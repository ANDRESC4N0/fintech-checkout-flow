import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { ProductEntity } from '../../domain/entities/product.entity';
import { CustomerEntity } from '../../domain/entities/customer.entity';
import { TransactionEntity } from '../../domain/entities/transaction.entity';
import { DeliveryEntity } from '../../domain/entities/delivery.entity';

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [ProductEntity, CustomerEntity, TransactionEntity, DeliveryEntity],
  migrations: [`${__dirname}/migrations/*.{ts,js}`],
  synchronize: false,
});
