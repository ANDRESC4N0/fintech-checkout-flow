import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TypeOrmProductRepository } from './typeorm-product.repository';
import { ProductEntity } from '../../domain/entities/product.entity';

describe('TypeOrmProductRepository', () => {
  let repository: TypeOrmProductRepository;
  const ormRepository = {
    find: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TypeOrmProductRepository,
        { provide: getRepositoryToken(ProductEntity), useValue: ormRepository },
      ],
    }).compile();

    repository = module.get<TypeOrmProductRepository>(TypeOrmProductRepository);
  });

  it('findAll queries only active products', async () => {
    ormRepository.find.mockResolvedValue([]);

    await repository.findAll();

    expect(ormRepository.find).toHaveBeenCalledWith({ where: { isActive: true } });
  });

  it('findById queries by id', async () => {
    ormRepository.findOne.mockResolvedValue(null);

    await repository.findById('d20e3138-8238-4b78-b439-8766ad4622fc');

    expect(ormRepository.findOne).toHaveBeenCalledWith({
      where: { id: 'd20e3138-8238-4b78-b439-8766ad4622fc' },
    });
  });
});
