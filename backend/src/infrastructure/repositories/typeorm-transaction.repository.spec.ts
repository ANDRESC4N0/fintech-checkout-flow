import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TypeOrmTransactionRepository } from './typeorm-transaction.repository';
import { TransactionEntity } from '../../domain/entities/transaction.entity';

describe('TypeOrmTransactionRepository', () => {
  let repository: TypeOrmTransactionRepository;
  const ormRepository = {
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TypeOrmTransactionRepository,
        { provide: getRepositoryToken(TransactionEntity), useValue: ormRepository },
      ],
    }).compile();

    repository = module.get<TypeOrmTransactionRepository>(TypeOrmTransactionRepository);
  });

  it('create persists a new entity', async () => {
    const data = { customerId: 'cust-1' };
    const created = { ...data };
    const saved = { id: 'txn-1', ...data };
    ormRepository.create.mockReturnValue(created);
    ormRepository.save.mockResolvedValue(saved);

    const result = await repository.create(data);

    expect(ormRepository.create).toHaveBeenCalledWith(data);
    expect(ormRepository.save).toHaveBeenCalledWith(created);
    expect(result).toEqual(saved);
  });

  it('findById queries by id', async () => {
    ormRepository.findOne.mockResolvedValue(null);

    await repository.findById('txn-1');

    expect(ormRepository.findOne).toHaveBeenCalledWith({ where: { id: 'txn-1' } });
  });

  describe('update', () => {
    it('returns null when the transaction does not exist', async () => {
      ormRepository.findOne.mockResolvedValue(null);

      const result = await repository.update('missing', { status: 'APPROVED' } as any);

      expect(result).toBeNull();
      expect(ormRepository.save).not.toHaveBeenCalled();
    });

    it('merges and saves the entity when found', async () => {
      const existing = { id: 'txn-1', status: 'PENDING' };
      ormRepository.findOne.mockResolvedValue(existing);
      ormRepository.save.mockResolvedValue({ ...existing, status: 'APPROVED' });

      const result = await repository.update('txn-1', { status: 'APPROVED' } as any);

      expect(ormRepository.save).toHaveBeenCalledWith({ ...existing, status: 'APPROVED' });
      expect(result).toEqual({ ...existing, status: 'APPROVED' });
    });
  });
});
