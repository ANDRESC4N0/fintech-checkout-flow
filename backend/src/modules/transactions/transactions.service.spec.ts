import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TransactionsService } from './transactions.service';
import { TRANSACTION_REPOSITORY_PORT } from '../../domain/ports/transaction-repository.port';
import { PRODUCT_REPOSITORY_PORT } from '../../domain/ports/product-repository.port';
import { CUSTOMER_REPOSITORY_PORT } from '../../domain/ports/customer-repository.port';
import { TransactionStatus } from '../../domain/entities/transaction.entity';
import { BASE_FEE_CENTS, DELIVERY_FEE_CENTS } from '../../domain/constants/fees.constants';
import { calculateIntegrityHash } from '../../common/utils/integrity-hash.util';

describe('TransactionsService', () => {
  let service: TransactionsService;

  const transactionRepository = { create: jest.fn(), findById: jest.fn(), update: jest.fn() };
  const productRepository = { findAll: jest.fn(), findById: jest.fn() };
  const customerRepository = { findByEmail: jest.fn(), findById: jest.fn(), save: jest.fn() };
  const configService = { get: jest.fn() };

  const customer = { id: 'cust-1' };
  const product = { id: 'prod-1', price: 10000, stock: 5 };

  const buildTransaction = (overrides: Record<string, unknown> = {}) => ({
    id: 'txn-1',
    customerId: 'cust-1',
    productId: 'prod-1',
    quantity: 2,
    unitPrice: 10000,
    baseFee: BASE_FEE_CENTS,
    deliveryFee: DELIVERY_FEE_CENTS,
    totalAmount: 10000 * 2 + BASE_FEE_CENTS + DELIVERY_FEE_CENTS,
    currency: 'COP',
    status: TransactionStatus.PENDING,
    paymentReference: 'TXN-fixed-reference',
    paymentMethodType: 'CARD',
    cardLastFour: null,
    cardBrand: null,
    errorReason: null,
    ...overrides,
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    configService.get.mockReturnValue('test-secret');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        { provide: TRANSACTION_REPOSITORY_PORT, useValue: transactionRepository },
        { provide: PRODUCT_REPOSITORY_PORT, useValue: productRepository },
        { provide: CUSTOMER_REPOSITORY_PORT, useValue: customerRepository },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
  });

  describe('create', () => {
    it('computes fees/total and creates a PENDING transaction', async () => {
      customerRepository.findById.mockResolvedValue(customer);
      productRepository.findById.mockResolvedValue(product);
      transactionRepository.create.mockResolvedValue(buildTransaction());

      const result = await service.create({
        customerId: 'cust-1',
        productId: 'prod-1',
        quantity: 2,
      });

      expect(transactionRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          unitPrice: 10000,
          baseFee: BASE_FEE_CENTS,
          deliveryFee: DELIVERY_FEE_CENTS,
          totalAmount: 10000 * 2 + BASE_FEE_CENTS + DELIVERY_FEE_CENTS,
          status: TransactionStatus.PENDING,
        }),
      );
      expect(result.totalAmount).toBe(10000 * 2 + BASE_FEE_CENTS + DELIVERY_FEE_CENTS);
      expect(result.integrityHash).toBe(
        calculateIntegrityHash(
          'TXN-fixed-reference',
          10000 * 2 + BASE_FEE_CENTS + DELIVERY_FEE_CENTS,
          'COP',
          'test-secret',
        ),
      );
    });

    it('defaults quantity to 1 when not provided', async () => {
      customerRepository.findById.mockResolvedValue(customer);
      productRepository.findById.mockResolvedValue(product);
      transactionRepository.create.mockResolvedValue(buildTransaction({ quantity: 1 }));

      await service.create({ customerId: 'cust-1', productId: 'prod-1' });

      expect(transactionRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({ quantity: 1 }),
      );
    });

    it('throws NotFoundException when the customer does not exist', async () => {
      customerRepository.findById.mockResolvedValue(null);

      await expect(
        service.create({ customerId: 'missing', productId: 'prod-1' }),
      ).rejects.toThrow(NotFoundException);
      expect(transactionRepository.create).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the product does not exist', async () => {
      customerRepository.findById.mockResolvedValue(customer);
      productRepository.findById.mockResolvedValue(null);

      await expect(
        service.create({ customerId: 'cust-1', productId: 'missing' }),
      ).rejects.toThrow(NotFoundException);
      expect(transactionRepository.create).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when stock is insufficient', async () => {
      customerRepository.findById.mockResolvedValue(customer);
      productRepository.findById.mockResolvedValue({ ...product, stock: 1 });

      await expect(
        service.create({ customerId: 'cust-1', productId: 'prod-1', quantity: 2 }),
      ).rejects.toThrow(BadRequestException);
      expect(transactionRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('returns the mapped transaction when found', async () => {
      transactionRepository.findById.mockResolvedValue(buildTransaction());

      const result = await service.findById('txn-1');

      expect(result.id).toBe('txn-1');
    });

    it('throws NotFoundException when the transaction does not exist', async () => {
      transactionRepository.findById.mockResolvedValue(null);

      await expect(service.findById('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('updates the transaction status and provider metadata', async () => {
      transactionRepository.update.mockResolvedValue(
        buildTransaction({ status: TransactionStatus.APPROVED, cardLastFour: '4242' }),
      );

      const result = await service.update('txn-1', {
        status: TransactionStatus.APPROVED,
        cardLastFour: '4242',
      });

      expect(result.status).toBe(TransactionStatus.APPROVED);
      expect(result.cardLastFour).toBe('4242');
    });

    it('throws NotFoundException when the transaction does not exist', async () => {
      transactionRepository.update.mockResolvedValue(null);

      await expect(
        service.update('missing', { status: TransactionStatus.DECLINED }),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
