import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Request } from 'express';
import { EthioPaymentService } from './ethio-payment.service';
import { CreateOrderDto, RefundOrderDto, QueryOrderDto } from './dto/ethio-payment.dto';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Ethio Telecom Payment')
@Controller('ethio-payment')
export class EthioPaymentController {
  constructor(private service: EthioPaymentService) {}

  @Post('create-order')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a payment order for a course' })
  async createOrder(@CurrentUser() user: JwtPayload, @Body() dto: CreateOrderDto) {
    return this.service.createOrder(user.sub, dto);
  }

  @Post('notify')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Payment notification callback from Ethio Telecom' })
  async handleNotify(@Body() body: Record<string, any>, @Req() req: Request) {
    const ip = req.ip || req.socket.remoteAddress;
    return this.service.handleNotifyCallback(body, ip);
  }

  @Post('query-order')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Query order status' })
  async queryOrder(@Body() dto: QueryOrderDto) {
    return this.service.queryOrder(dto.orderNumber);
  }

  @Post('refund')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Refund an order (admin only)' })
  async refundOrder(@CurrentUser() user: JwtPayload, @Body() dto: RefundOrderDto) {
    return this.service.refundOrder(dto.orderNumber, user.sub, dto.reason);
  }

  @Get('my-orders')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user orders' })
  async getMyOrders(@CurrentUser() user: JwtPayload) {
    return this.service.getUserOrders(user.sub);
  }

  @Get('orders')
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all orders (admin)' })
  async getAllOrders(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.service.getAllOrders(page || 1, limit || 20);
  }
}
