import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProductEntity } from './domain/entities/product.entity';
import { CustomerEntity } from './domain/entities/customer.entity';
import { TransactionEntity } from './domain/entities/transaction.entity';
import { DeliveryEntity } from './domain/entities/delivery.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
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
  providers: [AppService],
})
export class AppModule {}
