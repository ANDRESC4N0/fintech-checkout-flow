import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductEntity } from '../../domain/entities/product.entity';
import { PRODUCT_REPOSITORY_PORT } from '../../domain/ports/product-repository.port';
import { TypeOrmProductRepository } from '../../infrastructure/repositories/typeorm-product.repository';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';

@Module({
  imports: [TypeOrmModule.forFeature([ProductEntity])],
  controllers: [ProductsController],
  providers: [
    ProductsService,
    { provide: PRODUCT_REPOSITORY_PORT, useClass: TypeOrmProductRepository },
  ],
})
export class ProductsModule {}
