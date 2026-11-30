import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { ProductsService } from './products.service';
import { PRODUCT_REPOSITORY_PORT } from '../../domain/ports/product-repository.port';
import { ProductEntity } from '../../domain/entities/product.entity';

describe('ProductsService', () => {
  let service: ProductsService;
  const productRepository = {
    findAll: jest.fn(),
    findById: jest.fn(),
  };

  const buildProduct = (overrides: Partial<ProductEntity> = {}): ProductEntity => ({
    id: 'd20e3138-8238-4b78-b439-8766ad4622fc',
    name: 'Audífonos Inalámbricos',
    description: 'Descripción de prueba',
    price: 25990000,
    stock: 15,
    imageUrl: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        { provide: PRODUCT_REPOSITORY_PORT, useValue: productRepository },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
  });

  describe('findAll', () => {
    it('returns products mapped to response DTOs', async () => {
      productRepository.findAll.mockResolvedValue([buildProduct()]);

      const result = await service.findAll();

      expect(result).toEqual([
        {
          id: 'd20e3138-8238-4b78-b439-8766ad4622fc',
          name: 'Audífonos Inalámbricos',
          description: 'Descripción de prueba',
          price: 25990000,
          stock: 15,
          imageUrl: null,
        },
      ]);
    });

    it('returns an empty array when there are no products', async () => {
      productRepository.findAll.mockResolvedValue([]);

      const result = await service.findAll();

      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('returns the mapped product when found', async () => {
      productRepository.findById.mockResolvedValue(buildProduct());

      const result = await service.findById('d20e3138-8238-4b78-b439-8766ad4622fc');

      expect(result.id).toBe('d20e3138-8238-4b78-b439-8766ad4622fc');
      expect(productRepository.findById).toHaveBeenCalledWith(
        'd20e3138-8238-4b78-b439-8766ad4622fc',
      );
    });

    it('throws NotFoundException when the product does not exist', async () => {
      productRepository.findById.mockResolvedValue(null);

      await expect(service.findById('missing-id')).rejects.toThrow(NotFoundException);
    });
  });
});
