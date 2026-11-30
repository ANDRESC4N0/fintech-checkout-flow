import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TypeOrmCustomerRepository } from './typeorm-customer.repository';
import { CustomerEntity } from '../../domain/entities/customer.entity';

describe('TypeOrmCustomerRepository', () => {
  let repository: TypeOrmCustomerRepository;
  const ormRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TypeOrmCustomerRepository,
        { provide: getRepositoryToken(CustomerEntity), useValue: ormRepository },
      ],
    }).compile();

    repository = module.get<TypeOrmCustomerRepository>(TypeOrmCustomerRepository);
  });

  it('findByEmail queries by email', async () => {
    ormRepository.findOne.mockResolvedValue(null);

    await repository.findByEmail('juana@example.com');

    expect(ormRepository.findOne).toHaveBeenCalledWith({
      where: { email: 'juana@example.com' },
    });
  });

  it('findById queries by id', async () => {
    ormRepository.findOne.mockResolvedValue(null);

    await repository.findById('d20e3138-8238-4b78-b439-8766ad4622fc');

    expect(ormRepository.findOne).toHaveBeenCalledWith({
      where: { id: 'd20e3138-8238-4b78-b439-8766ad4622fc' },
    });
  });

  it('save creates and persists the entity', async () => {
    const partial = { email: 'juana@example.com' };
    const created = { ...partial };
    const saved = { id: 'd20e3138-8238-4b78-b439-8766ad4622fc', ...partial };
    ormRepository.create.mockReturnValue(created);
    ormRepository.save.mockResolvedValue(saved);

    const result = await repository.save(partial);

    expect(ormRepository.create).toHaveBeenCalledWith(partial);
    expect(ormRepository.save).toHaveBeenCalledWith(created);
    expect(result).toEqual(saved);
  });
});
