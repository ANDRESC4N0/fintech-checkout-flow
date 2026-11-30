import { Module } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SanitizedLoggingInterceptor } from './common/interceptors/sanitized-logging.interceptor';
import { ProductEntity } from './domain/entities/product.entity';
import { CustomerEntity } from './domain/entities/customer.entity';
import { TransactionEntity } from './domain/entities/transaction.entity';
import { DeliveryEntity } from './domain/entities/delivery.entity';
import { ProductsModule } from './modules/products/products.module';
import { CustomersModule } from './modules/customers/customers.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { DeliveriesModule } from './modules/deliveries/deliveries.module';
import { PaymentGatewayModule } from './infrastructure/adapters/payment-gateway.module';
import { PaymentsModule } from './modules/payments/payments.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 30,
      },
    ]),
    ProductsModule,
    CustomersModule,
    TransactionsModule,
    DeliveriesModule,
    PaymentGatewayModule,
    PaymentsModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        url: configService.get<string>('DATABASE_URL'),
        entities: [ProductEntity, CustomerEntity, TransactionEntity, DeliveryEntity],
        migrations: [`${__dirname}/infrastructure/database/migrations/*.{ts,js}`],
        synchronize: false,
      }),
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: SanitizedLoggingInterceptor },
  ],
})
export class AppModule {}
