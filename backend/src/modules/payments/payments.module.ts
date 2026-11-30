import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductEntity } from '../../domain/entities/product.entity';
import { CustomerEntity } from '../../domain/entities/customer.entity';
import { TransactionEntity } from '../../domain/entities/transaction.entity';
import { DeliveryEntity } from '../../domain/entities/delivery.entity';
import { PRODUCT_REPOSITORY_PORT } from '../../domain/ports/product-repository.port';
import { CUSTOMER_REPOSITORY_PORT } from '../../domain/ports/customer-repository.port';
import { TRANSACTION_REPOSITORY_PORT } from '../../domain/ports/transaction-repository.port';
import { DELIVERY_REPOSITORY_PORT } from '../../domain/ports/delivery-repository.port';
import { TypeOrmProductRepository } from '../../infrastructure/repositories/typeorm-product.repository';
import { TypeOrmCustomerRepository } from '../../infrastructure/repositories/typeorm-customer.repository';
import { TypeOrmTransactionRepository } from '../../infrastructure/repositories/typeorm-transaction.repository';
import { TypeOrmDeliveryRepository } from '../../infrastructure/repositories/typeorm-delivery.repository';
import { PaymentGatewayModule } from '../../infrastructure/adapters/payment-gateway.module';
import { ProcessPaymentUseCase } from '../../domain/use-cases/process-payment.use-case';
import { PaymentsController } from './payments.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ProductEntity,
      CustomerEntity,
      TransactionEntity,
      DeliveryEntity,
    ]),
    PaymentGatewayModule,
  ],
  controllers: [PaymentsController],
  providers: [
    ProcessPaymentUseCase,
    { provide: PRODUCT_REPOSITORY_PORT, useClass: TypeOrmProductRepository },
    { provide: CUSTOMER_REPOSITORY_PORT, useClass: TypeOrmCustomerRepository },
    { provide: TRANSACTION_REPOSITORY_PORT, useClass: TypeOrmTransactionRepository },
    { provide: DELIVERY_REPOSITORY_PORT, useClass: TypeOrmDeliveryRepository },
  ],
})
export class PaymentsModule {}
