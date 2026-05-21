import { Module } from '@nestjs/common';
import { EthioPaymentService } from './ethio-payment.service';
import { EthioPaymentController } from './ethio-payment.controller';
import { EthioSignatureService } from './ethio-signature.service';

@Module({
  controllers: [EthioPaymentController],
  providers: [EthioPaymentService, EthioSignatureService],
  exports: [EthioPaymentService],
})
export class EthioPaymentModule {}
