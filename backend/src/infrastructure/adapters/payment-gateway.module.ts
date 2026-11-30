import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PAYMENT_GATEWAY_PORT } from '../../domain/ports/payment-gateway.port';
import { PaymentGatewayAdapter } from './payment-gateway.adapter';

@Module({
  imports: [
    HttpModule.register({
      timeout: 10000,
      maxRedirects: 5,
    }),
  ],
  providers: [
    { provide: PAYMENT_GATEWAY_PORT, useClass: PaymentGatewayAdapter },
  ],
  exports: [PAYMENT_GATEWAY_PORT],
})
export class PaymentGatewayModule {}
