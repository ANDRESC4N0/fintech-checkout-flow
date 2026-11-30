import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TransactionEntity } from '../../domain/entities/transaction.entity';
import { ProductEntity } from '../../domain/entities/product.entity';
import { CustomerEntity } from '../../domain/entities/customer.entity';
import { TRANSACTION_REPOSITORY_PORT } from '../../domain/ports/transaction-repository.port';
import { PRODUCT_REPOSITORY_PORT } from '../../domain/ports/product-repository.port';
import { CUSTOMER_REPOSITORY_PORT } from '../../domain/ports/customer-repository.port';
import { TypeOrmTransactionRepository } from '../../infrastructure/repositories/typeorm-transaction.repository';
import { TypeOrmProductRepository } from '../../infrastructure/repositories/typeorm-product.repository';
import { TypeOrmCustomerRepository } from '../../infrastructure/repositories/typeorm-customer.repository';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([TransactionEntity, ProductEntity, CustomerEntity]),
  ],
  controllers: [TransactionsController],
  providers: [
    TransactionsService,
    { provide: TRANSACTION_REPOSITORY_PORT, useClass: TypeOrmTransactionRepository },
    { provide: PRODUCT_REPOSITORY_PORT, useClass: TypeOrmProductRepository },
    { provide: CUSTOMER_REPOSITORY_PORT, useClass: TypeOrmCustomerRepository },
  ],
})
export class TransactionsModule {}
