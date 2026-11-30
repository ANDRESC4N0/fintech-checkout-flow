import { Test, TestingModule } from '@nestjs/testing';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { ProductResponseDto } from './dto/product-response.dto';

describe('ProductsController', () => {
  let controller: ProductsController;
  const productsService = {
    findAll: jest.fn(),
    findById: jest.fn(),
  };

  const buildResponseDto = (): ProductResponseDto => ({
    id: 'd20e3138-8238-4b78-b439-8766ad4622fc',
    name: 'Audífonos Inalámbricos',
    description: 'Descripción de prueba',
    price: 25990000,
    stock: 15,
    imageUrl: null,
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [{ provide: ProductsService, useValue: productsService }],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
  });

  it('findAll delegates to the service', async () => {
    productsService.findAll.mockResolvedValue([buildResponseDto()]);

    const result = await controller.findAll();

    expect(result).toEqual([buildResponseDto()]);
    expect(productsService.findAll).toHaveBeenCalledTimes(1);
  });

  it('findById delegates to the service with the given id', async () => {
    productsService.findById.mockResolvedValue(buildResponseDto());

    const result = await controller.findById('d20e3138-8238-4b78-b439-8766ad4622fc');

    expect(result).toEqual(buildResponseDto());
    expect(productsService.findById).toHaveBeenCalledWith(
      'd20e3138-8238-4b78-b439-8766ad4622fc',
    );
  });
});
