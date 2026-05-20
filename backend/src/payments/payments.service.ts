import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { PrismaService } from '../common/prisma.service';
import { CreateCheckoutDto } from './dto/payments.dto';
import { PaginationDto, PaginatedResult } from '../common/dto/pagination.dto';

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {
    const key = this.config.get<string>('STRIPE_SECRET_KEY');
    this.stripe = new Stripe(key || 'sk_test_placeholder', {
      apiVersion: '2024-06-20' as Stripe.LatestApiVersion,
    });
  }

  async createCheckout(userId: string, dto: CreateCheckoutDto) {
    const course = await this.prisma.course.findUnique({ where: { id: dto.courseId } });
    if (!course || course.deletedAt) throw new NotFoundException('Course not found');

    let price = Number(course.discountPrice ?? course.price);

    if (dto.couponCode) {
      const coupon = await this.prisma.coupon.findUnique({ where: { code: dto.couponCode } });
      if (!coupon || !coupon.isActive) throw new BadRequestException('Invalid coupon');
      if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new BadRequestException('Coupon expired');
      if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) throw new BadRequestException('Coupon limit reached');
      if (coupon.courseId && coupon.courseId !== dto.courseId) throw new BadRequestException('Coupon not valid for this course');

      if (coupon.isPercent) {
        price = price * (1 - coupon.discount / 100);
      } else {
        price = Math.max(0, price - coupon.discount);
      }

      await this.prisma.coupon.update({
        where: { id: coupon.id },
        data: { usedCount: { increment: 1 } },
      });
    }

    if (price <= 0) {
      await this.prisma.enrollment.create({
        data: { userId, courseId: dto.courseId },
      });
      await this.prisma.transaction.create({
        data: {
          userId,
          courseId: dto.courseId,
          amount: 0,
          status: 'COMPLETED',
          description: 'Free enrollment',
        },
      });
      return { url: null, enrolled: true };
    }

    const session = await this.stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [
        {
          price_data: {
            currency: course.currency.toLowerCase(),
            product_data: { name: course.title },
            unit_amount: Math.round(price * 100),
          },
          quantity: 1,
        },
      ],
      metadata: { userId, courseId: dto.courseId },
      success_url: `${this.config.get('APP_URL')}/courses/${course.slug}?payment=success`,
      cancel_url: `${this.config.get('APP_URL')}/courses/${course.slug}?payment=cancelled`,
    });

    return { url: session.url, sessionId: session.id };
  }

  async handleWebhook(payload: Buffer, signature: string) {
    const webhookSecret = this.config.get<string>('STRIPE_WEBHOOK_SECRET');
    let event: Stripe.Event;

    try {
      event = this.stripe.webhooks.constructEvent(payload, signature, webhookSecret || '');
    } catch {
      throw new BadRequestException('Invalid webhook signature');
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      const courseId = session.metadata?.courseId;

      if (userId && courseId) {
        await this.prisma.enrollment.create({
          data: { userId, courseId },
        });

        await this.prisma.transaction.create({
          data: {
            userId,
            courseId,
            amount: (session.amount_total || 0) / 100,
            status: 'COMPLETED',
            stripePaymentId: session.payment_intent as string,
            description: 'Course purchase',
          },
        });
      }
    }

    return { received: true };
  }

  async getTransactions(userId: string, query: PaginationDto) {
    const page = query.page || 1;
    const limit = query.limit || 20;
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { course: { select: { title: true, slug: true } } },
      }),
      this.prisma.transaction.count({ where: { userId } }),
    ]);

    return new PaginatedResult(transactions, total, page, limit);
  }

  async getInstructorRevenue(instructorId: string) {
    const transactions = await this.prisma.transaction.findMany({
      where: {
        course: { instructorId },
        status: 'COMPLETED',
      },
      select: { amount: true, createdAt: true },
    });

    const totalRevenue = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const platformFee = this.config.get<number>('STRIPE_PLATFORM_FEE_PERCENT') || 20;
    const netRevenue = totalRevenue * (1 - platformFee / 100);

    return {
      totalRevenue,
      platformFee: totalRevenue - netRevenue,
      netRevenue,
      totalTransactions: transactions.length,
    };
  }
}
