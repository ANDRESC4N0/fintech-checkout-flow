import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { DeliveriesService } from './deliveries.service';
import { DELIVERY_REPOSITORY_PORT } from '../../domain/ports/delivery-repository.port';
import { TRANSACTION_REPOSITORY_PORT } from '../../domain/ports/transaction-repository.port';
import { CUSTOMER_REPOSITORY_PORT } from '../../domain/ports/customer-repository.port';
import { TransactionStatus } from '../../domain/entities/transaction.entity';
import { DeliveryStatus } from '../../domain/entities/delivery.entity';

describe('DeliveriesService', () => {
  let service: DeliveriesService;
  const deliveryRepository = {
    createWithStockDecrement: jest.fn(),
    findById: jest.fn(),
    findByTransactionId: jest.fn(),
  };
  const transactionRepository = { create: jest.fn(), findById: jest.fn(), update: jest.fn() };
  const customerRepository = { findByEmail: jest.fn(), findById: jest.fn(), save: jest.fn() };

  const approvedTransaction = {
    id: 'txn-1',
    customerId: 'cust-1',
    productId: 'prod-1',
    quantity: 2,
    status: TransactionStatus.APPROVED,
  };

  const customer = {
    id: 'cust-1',
    fullName: 'Laura Gómez',
    address: 'Cra 50 #10-20',
    city: 'Medellín',
    phone: '+573009998888',
  };

  const createdDelivery = {
    id: 'deliv-1',
    transactionId: 'txn-1',
    customerId: 'cust-1',
    productId: 'prod-1',
    quantity: 2,
    fullName: customer.fullName,
    address: customer.address,
    city: customer.city,
    phone: customer.phone,
    status: DeliveryStatus.PENDING,
    notes: null,
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeliveriesService,
        { provide: DELIVERY_REPOSITORY_PORT, useValue: deliveryRepository },
        { provide: TRANSACTION_REPOSITORY_PORT, useValue: transactionRepository },
        { provide: CUSTOMER_REPOSITORY_PORT, useValue: customerRepository },
      ],
    }).compile();

    service = module.get<DeliveriesService>(DeliveriesService);
  });

  describe('create', () => {
    it('creates a delivery snapshotting customer data when the transaction is APPROVED', async () => {
      transactionRepository.findById.mockResolvedValue(approvedTransaction);
      deliveryRepository.findByTransactionId.mockResolvedValue(null);
      customerRepository.findById.mockResolvedValue(customer);
      deliveryRepository.createWithStockDecrement.mockResolvedValue(createdDelivery);

      const result = await service.create({ transactionId: 'txn-1' });

      expect(deliveryRepository.createWithStockDecrement).toHaveBeenCalledWith({
        delivery: expect.objectContaining({
          transactionId: 'txn-1',
          customerId: 'cust-1',
          productId: 'prod-1',
          quantity: 2,
          fullName: customer.fullName,
          address: customer.address,
          city: customer.city,
          phone: customer.phone,
          status: DeliveryStatus.PENDING,
        }),
        productId: 'prod-1',
        quantity: 2,
      });
      expect(result.id).toBe('deliv-1');
    });

    it('throws NotFoundException when the transaction does not exist', async () => {
      transactionRepository.findById.mockResolvedValue(null);

      await expect(service.create({ transactionId: 'missing' })).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws BadRequestException when the transaction is not APPROVED', async () => {
      transactionRepository.findById.mockResolvedValue({
        ...approvedTransaction,
        status: TransactionStatus.PENDING,
      });

      await expect(service.create({ transactionId: 'txn-1' })).rejects.toThrow(
        BadRequestException,
      );
      expect(deliveryRepository.createWithStockDecrement).not.toHaveBeenCalled();
    });

    it('throws ConflictException when a delivery already exists for the transaction', async () => {
      transactionRepository.findById.mockResolvedValue(approvedTransaction);
      deliveryRepository.findByTransactionId.mockResolvedValue(createdDelivery);

      await expect(service.create({ transactionId: 'txn-1' })).rejects.toThrow(
        ConflictException,
      );
      expect(deliveryRepository.createWithStockDecrement).not.toHaveBeenCalled();
    });

    it('throws NotFoundException when the customer behind the transaction is missing', async () => {
      transactionRepository.findById.mockResolvedValue(approvedTransaction);
      deliveryRepository.findByTransactionId.mockResolvedValue(null);
      customerRepository.findById.mockResolvedValue(null);

      await expect(service.create({ transactionId: 'txn-1' })).rejects.toThrow(
        NotFoundException,
      );
      expect(deliveryRepository.createWithStockDecrement).not.toHaveBeenCalled();
    });

    it('throws BadRequestException when stock is insufficient', async () => {
      transactionRepository.findById.mockResolvedValue(approvedTransaction);
      deliveryRepository.findByTransactionId.mockResolvedValue(null);
      customerRepository.findById.mockResolvedValue(customer);
      deliveryRepository.createWithStockDecrement.mockResolvedValue(null);

      await expect(service.create({ transactionId: 'txn-1' })).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('findById', () => {
    it('returns the mapped delivery when found', async () => {
      deliveryRepository.findById.mockResolvedValue(createdDelivery);

      const result = await service.findById('deliv-1');

      expect(result.id).toBe('deliv-1');
    });

    it('throws NotFoundException when the delivery does not exist', async () => {
      deliveryRepository.findById.mockResolvedValue(null);

      await expect(service.findById('missing')).rejects.toThrow(NotFoundException);
    });
  });
});
