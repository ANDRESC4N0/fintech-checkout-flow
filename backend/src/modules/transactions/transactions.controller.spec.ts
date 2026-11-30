import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transactions.service';
import { TransactionResponseDto } from './dto/transaction-response.dto';
import { TransactionStatus } from '../../domain/entities/transaction.entity';

describe('TransactionsController', () => {
  let controller: TransactionsController;
  const transactionsService = {
    create: jest.fn(),
    findById: jest.fn(),
    update: jest.fn(),
  };

  const buildResponseDto = (overrides: Partial<TransactionResponseDto> = {}): TransactionResponseDto => ({
    id: 'txn-1',
    customerId: 'cust-1',
    productId: 'prod-1',
    quantity: 1,
    unitPrice: 10000,
    baseFee: 500000,
    deliveryFee: 800000,
    totalAmount: 1310000,
    currency: 'COP',
    status: TransactionStatus.PENDING,
    paymentReference: 'TXN-1',
    integrityHash: 'hash',
    cardLastFour: null,
    cardBrand: null,
    errorReason: null,
    ...overrides,
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TransactionsController],
      providers: [{ provide: TransactionsService, useValue: transactionsService }],
    }).compile();

    controller = module.get<TransactionsController>(TransactionsController);
  });

  it('create delegates to the service', async () => {
    transactionsService.create.mockResolvedValue(buildResponseDto());

    const dto = { customerId: 'cust-1', productId: 'prod-1', quantity: 1 };
    const result = await controller.create(dto);

    expect(result).toEqual(buildResponseDto());
    expect(transactionsService.create).toHaveBeenCalledWith(dto);
  });

  it('findById delegates to the service', async () => {
    transactionsService.findById.mockResolvedValue(buildResponseDto());

    const result = await controller.findById('txn-1');

    expect(result).toEqual(buildResponseDto());
    expect(transactionsService.findById).toHaveBeenCalledWith('txn-1');
  });

  it('update delegates to the service', async () => {
    const updated = buildResponseDto({ status: TransactionStatus.APPROVED });
    transactionsService.update.mockResolvedValue(updated);

    const dto = { status: TransactionStatus.APPROVED };
    const result = await controller.update('txn-1', dto);

    expect(result).toEqual(updated);
    expect(transactionsService.update).toHaveBeenCalledWith('txn-1', dto);
  });
});
