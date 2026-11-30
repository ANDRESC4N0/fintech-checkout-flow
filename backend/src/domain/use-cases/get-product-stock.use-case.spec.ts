import { Test, TestingModule } from '@nestjs/testing';
import { GetProductStockUseCase } from './get-product-stock.use-case';
import { PRODUCT_REPOSITORY_PORT } from '../ports/product-repository.port';

describe('GetProductStockUseCase', () => {
  let useCase: GetProductStockUseCase;
  const productRepository = { findAll: jest.fn(), findById: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetProductStockUseCase,
        { provide: PRODUCT_REPOSITORY_PORT, useValue: productRepository },
      ],
    }).compile();

    useCase = module.get<GetProductStockUseCase>(GetProductStockUseCase);
  });

  it('returns Success with the current stock when the product exists', async () => {
    productRepository.findById.mockResolvedValue({ id: 'prod-1', stock: 7 });

    const result = await useCase.execute('prod-1');

    expect(result.isSuccess).toBe(true);
    expect(result.getValue()).toEqual({ productId: 'prod-1', stock: 7 });
  });

  it('returns Failure with PRODUCT_NOT_FOUND when the product does not exist', async () => {
    productRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute('missing');

    expect(result.isFailure).toBe(true);
    expect(result.getError()).toEqual({ type: 'PRODUCT_NOT_FOUND' });
  });
});
