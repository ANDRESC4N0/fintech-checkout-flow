import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeliveryEntity } from '../../domain/entities/delivery.entity';
import { TransactionEntity } from '../../domain/entities/transaction.entity';
import { CustomerEntity } from '../../domain/entities/customer.entity';
import { DELIVERY_REPOSITORY_PORT } from '../../domain/ports/delivery-repository.port';
import { TRANSACTION_REPOSITORY_PORT } from '../../domain/ports/transaction-repository.port';
import { CUSTOMER_REPOSITORY_PORT } from '../../domain/ports/customer-repository.port';
import { TypeOrmDeliveryRepository } from '../../infrastructure/repositories/typeorm-delivery.repository';
import { TypeOrmTransactionRepository } from '../../infrastructure/repositories/typeorm-transaction.repository';
import { TypeOrmCustomerRepository } from '../../infrastructure/repositories/typeorm-customer.repository';
import { DeliveriesController } from './deliveries.controller';
import { DeliveriesService } from './deliveries.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([DeliveryEntity, TransactionEntity, CustomerEntity]),
  ],
  controllers: [DeliveriesController],
  providers: [
    DeliveriesService,
    { provide: DELIVERY_REPOSITORY_PORT, useClass: TypeOrmDeliveryRepository },
    { provide: TRANSACTION_REPOSITORY_PORT, useClass: TypeOrmTransactionRepository },
    { provide: CUSTOMER_REPOSITORY_PORT, useClass: TypeOrmCustomerRepository },
  ],
})
export class DeliveriesModule {}
