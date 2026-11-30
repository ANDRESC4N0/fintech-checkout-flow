import { Test, TestingModule } from '@nestjs/testing';
import { getDataSourceToken, getRepositoryToken } from '@nestjs/typeorm';
import { TypeOrmDeliveryRepository } from './typeorm-delivery.repository';
import { DeliveryEntity } from '../../domain/entities/delivery.entity';

function buildQueryBuilderMock(affected: number) {
  const qb: any = {};
  qb.update = jest.fn().mockReturnValue(qb);
  qb.set = jest.fn().mockReturnValue(qb);
  qb.where = jest.fn().mockReturnValue(qb);
  qb.andWhere = jest.fn().mockReturnValue(qb);
  qb.setParameters = jest.fn().mockReturnValue(qb);
  qb.execute = jest.fn().mockResolvedValue({ affected });
  return qb;
}

describe('TypeOrmDeliveryRepository', () => {
  let repository: TypeOrmDeliveryRepository;
  const ormRepository = { findOne: jest.fn() };
  const manager = { createQueryBuilder: jest.fn(), create: jest.fn(), save: jest.fn() };
  const dataSource = { transaction: jest.fn((cb: any) => cb(manager)) };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TypeOrmDeliveryRepository,
        { provide: getRepositoryToken(DeliveryEntity), useValue: ormRepository },
        { provide: getDataSourceToken(), useValue: dataSource },
      ],
    }).compile();

    repository = module.get<TypeOrmDeliveryRepository>(TypeOrmDeliveryRepository);
  });

  describe('createWithStockDecrement', () => {
    it('creates the delivery when stock decrement affects a row', async () => {
      manager.createQueryBuilder.mockReturnValue(buildQueryBuilderMock(1));
      const created = { transactionId: 'txn-1' };
      const saved = { id: 'deliv-1', ...created };
      manager.create.mockReturnValue(created);
      manager.save.mockResolvedValue(saved);

      const result = await repository.createWithStockDecrement({
        delivery: created,
        productId: 'prod-1',
        quantity: 2,
      });

      expect(manager.create).toHaveBeenCalledWith(DeliveryEntity, created);
      expect(manager.save).toHaveBeenCalledWith(DeliveryEntity, created);
      expect(result).toEqual(saved);
    });

    it('returns null without creating the delivery when stock is insufficient', async () => {
      manager.createQueryBuilder.mockReturnValue(buildQueryBuilderMock(0));

      const result = await repository.createWithStockDecrement({
        delivery: { transactionId: 'txn-1' },
        productId: 'prod-1',
        quantity: 999,
      });

      expect(result).toBeNull();
      expect(manager.create).not.toHaveBeenCalled();
      expect(manager.save).not.toHaveBeenCalled();
    });
  });

  it('findById queries by id', async () => {
    ormRepository.findOne.mockResolvedValue(null);

    await repository.findById('deliv-1');

    expect(ormRepository.findOne).toHaveBeenCalledWith({ where: { id: 'deliv-1' } });
  });

  it('findByTransactionId queries by transactionId', async () => {
    ormRepository.findOne.mockResolvedValue(null);

    await repository.findByTransactionId('txn-1');

    expect(ormRepository.findOne).toHaveBeenCalledWith({
      where: { transactionId: 'txn-1' },
    });
  });
});
