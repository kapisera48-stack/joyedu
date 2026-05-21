import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../common/prisma.service';
import { RedisService } from '../common/redis.service';
import { EthioSignatureService } from './ethio-signature.service';
import { CreateOrderDto, RefundOrderDto } from './dto/ethio-payment.dto';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EthioPaymentService {
  private readonly logger = new Logger(EthioPaymentService.name);
  private readonly baseUrl: string;
  private readonly appId: string;
  private readonly appSecret: string;
  private readonly notifyUrl: string;
  private readonly returnUrl: string;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private redis: RedisService,
    private signatureService: EthioSignatureService,
  ) {
    this.baseUrl = this.config.get<string>('ETHIO_API_BASE_URL') || 'https://api.ethiotelecom.et';
    this.appId = this.config.get<string>('ETHIO_APP_ID') || '';
    this.appSecret = this.config.get<string>('ETHIO_APP_SECRET') || '';
    this.notifyUrl = this.config.get<string>('ETHIO_NOTIFY_URL') || '';
    this.returnUrl = this.config.get<string>('ETHIO_RETURN_URL') || '';
  }

  async getAccessToken(): Promise<string> {
    const cached = await this.redis.get('ethio:access_token');
    if (cached) return cached;

    try {
      const response = await fetch(`${this.baseUrl}/apiaccess/payment/gateway/payment/v1/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appId: this.appId,
          appSecret: this.appSecret,
        }),
      });

      const data = await response.json();
      if (data.token) {
        await this.redis.set('ethio:access_token', data.token, 3500);
        return data.token;
      }
      throw new Error('Failed to get access token');
    } catch (error: any) {
      this.logger.error(`Failed to get Ethio Telecom access token: ${error.message}`);
      throw new BadRequestException('Payment service temporarily unavailable');
    }
  }

  async createOrder(userId: string, dto: CreateOrderDto) {
    const course = await this.prisma.course.findUnique({
      where: { id: dto.courseId },
    });
    if (!course || course.deletedAt) {
      throw new NotFoundException('Course not found');
    }

    const existingEnrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: dto.courseId } },
    });
    if (existingEnrollment) {
      throw new BadRequestException('Already enrolled in this course');
    }

    const idempotencyKey = dto.idempotencyKey || uuidv4();

    const existingOrder = await this.prisma.paymentOrder.findUnique({
      where: { idempotencyKey },
    });
    if (existingOrder) {
      this.logger.warn(`Duplicate order attempt with key: ${idempotencyKey}`);
      return {
        order: existingOrder,
        checkoutUrl: existingOrder.checkoutUrl,
        duplicate: true,
      };
    }

    const orderNumber = `JE-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const amount = Number(course.discountPrice ?? course.price);

    const order = await this.prisma.paymentOrder.create({
      data: {
        userId,
        courseId: dto.courseId,
        orderNumber,
        idempotencyKey,
        amount,
        currency: 'ETB',
        status: 'PENDING',
      },
    });

    await this.logAudit(order.id, 'ORDER_CREATED', {
      userId,
      courseId: dto.courseId,
      amount,
      orderNumber,
    });

    try {
      const token = await this.getAccessToken();
      const timestamp = new Date().toISOString();

      const requestBody = {
        appId: this.appId,
        merOrderNo: orderNumber,
        notifyUrl: this.notifyUrl,
        returnUrl: `${this.returnUrl}?orderNo=${orderNumber}`,
        totalAmount: amount.toFixed(2),
        currency: 'ETB',
        subject: course.title,
        body: `Payment for course: ${course.title}`,
        timestamp,
      };

      const signature = this.signatureService.generateSignature(
        requestBody as unknown as Record<string, string>,
      );

      const response = await fetch(
        `${this.baseUrl}/apiaccess/payment/gateway/payment/v1/merchant/preOrder`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...requestBody,
            sign: signature,
          }),
        },
      );

      const result = await response.json();

      await this.prisma.paymentTransaction.create({
        data: {
          orderId: order.id,
          type: 'CREATE_ORDER',
          amount,
          status: 'PENDING',
          rawResponse: result,
        },
      });

      if (result.merOrderNo || result.prepayId) {
        const checkoutUrl = result.cashierUrl || result.checkoutUrl || '';
        await this.prisma.paymentOrder.update({
          where: { id: order.id },
          data: {
            providerOrderId: result.prepayId || result.merOrderNo,
            checkoutUrl,
          },
        });

        await this.logAudit(order.id, 'CHECKOUT_URL_GENERATED', { checkoutUrl });

        return {
          order: { ...order, checkoutUrl },
          checkoutUrl,
        };
      }

      this.logger.error(`Create order failed: ${JSON.stringify(result)}`);
      await this.logAudit(order.id, 'CREATE_ORDER_FAILED', result);

      return {
        order,
        checkoutUrl: null,
        error: 'Failed to create payment order with provider',
      };
    } catch (error: any) {
      this.logger.error(`Payment order creation error: ${error.message}`);
      await this.logAudit(order.id, 'CREATE_ORDER_ERROR', { error: error.message });

      return {
        order,
        checkoutUrl: null,
        error: 'Payment service error',
      };
    }
  }

  async handleNotifyCallback(body: Record<string, any>, ip?: string) {
    const { merOrderNo, tradeNo, totalAmount, sign, ...otherParams } = body;

    await this.logAudit(null, 'NOTIFY_CALLBACK_RECEIVED', { body, ip });

    if (!merOrderNo) {
      throw new BadRequestException('Missing order number');
    }

    const order = await this.prisma.paymentOrder.findUnique({
      where: { orderNumber: merOrderNo },
    });
    if (!order) {
      this.logger.warn(`Callback for unknown order: ${merOrderNo}`);
      throw new NotFoundException('Order not found');
    }

    if (order.status === 'SUCCESS') {
      this.logger.warn(`Duplicate callback for completed order: ${merOrderNo}`);
      return { result: 'SUCCESS', message: 'Already processed' };
    }

    if (sign) {
      const paramsToVerify: Record<string, any> = { merOrderNo, tradeNo, totalAmount, ...otherParams };
      delete paramsToVerify['sign'];
      const isValid = this.signatureService.verifySignature(
        paramsToVerify as Record<string, string>,
        sign,
      );
      if (!isValid) {
        await this.logAudit(order.id, 'SIGNATURE_VERIFICATION_FAILED', { sign });
        throw new BadRequestException('Invalid signature');
      }
    }

    await this.prisma.paymentTransaction.create({
      data: {
        orderId: order.id,
        type: 'NOTIFY_CALLBACK',
        amount: Number(totalAmount || order.amount),
        status: 'SUCCESS',
        providerRef: tradeNo,
        rawResponse: body,
      },
    });

    await this.prisma.paymentOrder.update({
      where: { id: order.id },
      data: {
        status: 'SUCCESS',
        providerTradeNo: tradeNo,
        paidAt: new Date(),
      },
    });

    await this.prisma.enrollment.create({
      data: {
        userId: order.userId,
        courseId: order.courseId,
      },
    });

    await this.logAudit(order.id, 'PAYMENT_SUCCESS_COURSE_UNLOCKED', {
      userId: order.userId,
      courseId: order.courseId,
    });

    this.logger.log(`Payment success for order ${merOrderNo}, course unlocked`);

    return { result: 'SUCCESS' };
  }

  async queryOrder(orderNumber: string) {
    const order = await this.prisma.paymentOrder.findUnique({
      where: { orderNumber },
      include: {
        transactions: { orderBy: { createdAt: 'desc' } },
        course: { select: { id: true, title: true, slug: true } },
        user: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
    });
    if (!order) throw new NotFoundException('Order not found');

    try {
      const token = await this.getAccessToken();
      const response = await fetch(
        `${this.baseUrl}/apiaccess/payment/gateway/payment/v1/merchant/queryOrder`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            appId: this.appId,
            merOrderNo: orderNumber,
          }),
        },
      );
      const result = await response.json();

      await this.prisma.paymentTransaction.create({
        data: {
          orderId: order.id,
          type: 'QUERY_ORDER',
          amount: Number(order.amount),
          status: order.status as any,
          rawResponse: result,
        },
      });

      return { order, providerStatus: result };
    } catch (error: any) {
      this.logger.error(`Query order failed: ${error.message}`);
      return { order, providerStatus: null, error: error.message };
    }
  }

  async refundOrder(orderNumber: string, adminId: string, reason?: string) {
    const order = await this.prisma.paymentOrder.findUnique({
      where: { orderNumber },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (order.status !== 'SUCCESS') {
      throw new BadRequestException('Can only refund successful orders');
    }

    await this.logAudit(order.id, 'REFUND_INITIATED', {
      adminId,
      reason,
    });

    try {
      const token = await this.getAccessToken();
      const refundOrderNo = `RF-${Date.now()}`;
      const response = await fetch(
        `${this.baseUrl}/apiaccess/payment/gateway/payment/v1/merchant/refundOrder`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            appId: this.appId,
            merOrderNo: orderNumber,
            refundOrderNo,
            refundAmount: Number(order.amount).toFixed(2),
            reason: reason || 'Admin initiated refund',
          }),
        },
      );
      const result = await response.json();

      await this.prisma.paymentTransaction.create({
        data: {
          orderId: order.id,
          type: 'REFUND',
          amount: Number(order.amount),
          status: result.success ? 'REFUNDED' : 'FAILED',
          rawResponse: result,
        },
      });

      if (result.success || result.code === '0') {
        await this.prisma.paymentOrder.update({
          where: { id: order.id },
          data: { status: 'REFUNDED' },
        });

        await this.prisma.enrollment.deleteMany({
          where: {
            userId: order.userId,
            courseId: order.courseId,
          },
        });

        await this.logAudit(order.id, 'REFUND_SUCCESS', { refundOrderNo });
        return { success: true, refundOrderNo };
      }

      await this.logAudit(order.id, 'REFUND_FAILED', result);
      return { success: false, error: result.message || 'Refund failed' };
    } catch (error: any) {
      this.logger.error(`Refund failed: ${error.message}`);
      await this.logAudit(order.id, 'REFUND_ERROR', { error: error.message });
      throw new BadRequestException('Refund service error');
    }
  }

  async getUserOrders(userId: string) {
    return this.prisma.paymentOrder.findMany({
      where: { userId },
      include: {
        course: { select: { id: true, title: true, slug: true, thumbnail: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAllOrders(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      this.prisma.paymentOrder.findMany({
        skip,
        take: limit,
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
          course: { select: { id: true, title: true, slug: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.paymentOrder.count(),
    ]);

    return {
      data: orders,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  private async logAudit(orderId: string | null, action: string, payload: any, ip?: string) {
    await this.prisma.paymentAuditLog.create({
      data: { orderId, action, payload, ipAddress: ip },
    });
  }
}
