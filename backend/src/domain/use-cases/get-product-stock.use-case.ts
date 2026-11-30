import { Inject, Injectable } from '@nestjs/common';
import {
  PRODUCT_REPOSITORY_PORT,
  ProductRepositoryPort,
} from '../ports/product-repository.port';
import { Failure, Result, Success } from '../result';

export interface GetProductStockOutput {
  productId: string;
  stock: number;
}

export type GetProductStockError = { type: 'PRODUCT_NOT_FOUND' };

@Injectable()
export class GetProductStockUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY_PORT)
    private readonly productRepository: ProductRepositoryPort,
  ) {}

  async execute(
    productId: string,
  ): Promise<Result<GetProductStockOutput, GetProductStockError>> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      return Failure({ type: 'PRODUCT_NOT_FOUND' });
    }
    return Success({ productId: product.id, stock: product.stock });
  }
}
