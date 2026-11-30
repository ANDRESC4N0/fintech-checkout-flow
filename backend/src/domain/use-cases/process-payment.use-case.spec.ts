import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ProcessPaymentUseCase } from './process-payment.use-case';
import { PRODUCT_REPOSITORY_PORT } from '../ports/product-repository.port';
import { CUSTOMER_REPOSITORY_PORT } from '../ports/customer-repository.port';
import { TRANSACTION_REPOSITORY_PORT } from '../ports/transaction-repository.port';
import { DELIVERY_REPOSITORY_PORT } from '../ports/delivery-repository.port';
import { PAYMENT_GATEWAY_PORT, PaymentGatewayError } from '../ports/payment-gateway.port';
import { TransactionStatus } from '../entities/transaction.entity';
import { BASE_FEE_CENTS, DELIVERY_FEE_CENTS } from '../constants/fees.constants';

describe('ProcessPaymentUseCase', () => {
  let useCase: ProcessPaymentUseCase;

  const productRepository = { findAll: jest.fn(), findById: jest.fn() };
  const customerRepository = { findByEmail: jest.fn(), findById: jest.fn(), save: jest.fn() };
  const transactionRepository = { create: jest.fn(), findById: jest.fn(), update: jest.fn() };
  const deliveryRepository = {
    createWithStockDecrement: jest.fn(),
    findById: jest.fn(),
    findByTransactionId: jest.fn(),
  };
  const paymentGateway = {
    tokenizeCard: jest.fn(),
    createTransaction: jest.fn(),
    getTransaction: jest.fn(),
  };
  const configService = { get: jest.fn().mockReturnValue('integrity-secret') };

  const customer = {
    id: 'cust-1',
    fullName: 'Carlos Ruiz',
    email: 'carlos@example.com',
    address: 'Calle 10 #20-30',
    city: 'Bogotá',
    phone: '+573001112222',
  };
  const product = { id: 'prod-1', price: 25990000, stock: 10 };
  const card = {
    number: '4242424242424242',
    cvc: '123',
    expMonth: '12',
    expYear: '29',
    cardHolder: 'Carlos Ruiz',
  };

  const totalAmount = product.price * 2 + BASE_FEE_CENTS + DELIVERY_FEE_CENTS;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProcessPaymentUseCase,
        { provide: PRODUCT_REPOSITORY_PORT, useValue: productRepository },
        { provide: CUSTOMER_REPOSITORY_PORT, useValue: customerRepository },
        { provide: TRANSACTION_REPOSITORY_PORT, useValue: transactionRepository },
        { provide: DELIVERY_REPOSITORY_PORT, useValue: deliveryRepository },
        { provide: PAYMENT_GATEWAY_PORT, useValue: paymentGateway },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    useCase = module.get<ProcessPaymentUseCase>(ProcessPaymentUseCase);
    jest.spyOn(useCase as any, 'wait').mockResolvedValue(undefined);

    customerRepository.findById.mockResolvedValue(customer);
    productRepository.findById.mockResolvedValue(product);
    transactionRepository.create.mockResolvedValue({ id: 'txn-1', totalAmount });
    transactionRepository.update.mockImplementation((id, data) =>
      Promise.resolve({ id, totalAmount, ...data }),
    );
  });

  it('returns Failure CUSTOMER_NOT_FOUND when the customer does not exist', async () => {
    customerRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute({
      customerId: 'missing',
      productId: 'prod-1',
      quantity: 2,
      card,
    });

    expect(result.isFailure).toBe(true);
    expect(result.getError()).toEqual({ type: 'CUSTOMER_NOT_FOUND' });
    expect(transactionRepository.create).not.toHaveBeenCalled();
  });

  it('returns Failure PRODUCT_NOT_FOUND when the product does not exist', async () => {
    productRepository.findById.mockResolvedValue(null);

    const result = await useCase.execute({
      customerId: 'cust-1',
      productId: 'missing',
      quantity: 2,
      card,
    });

    expect(result.isFailure).toBe(true);
    expect(result.getError()).toEqual({ type: 'PRODUCT_NOT_FOUND' });
  });

  it('returns Failure INSUFFICIENT_STOCK without calling the gateway', async () => {
    const result = await useCase.execute({
      customerId: 'cust-1',
      productId: 'prod-1',
      quantity: 999,
      card,
    });

    expect(result.isFailure).toBe(true);
    expect(result.getError()).toEqual({ type: 'INSUFFICIENT_STOCK' });
    expect(paymentGateway.tokenizeCard).not.toHaveBeenCalled();
  });

  it('approves immediately, updates the transaction and creates the delivery', async () => {
    paymentGateway.tokenizeCard.mockResolvedValue({ token: 'tok_123' });
    paymentGateway.createTransaction.mockResolvedValue({
      providerTransactionId: 'ext-1',
      status: 'APPROVED',
    });
    deliveryRepository.createWithStockDecrement.mockResolvedValue({ id: 'deliv-1' });

    const result = await useCase.execute({
      customerId: 'cust-1',
      productId: 'prod-1',
      quantity: 2,
      card,
    });

    expect(result.isSuccess).toBe(true);
    expect(result.getValue()).toEqual({
      transactionId: 'txn-1',
      status: TransactionStatus.APPROVED,
      deliveryId: 'deliv-1',
    });
    expect(transactionRepository.update).toHaveBeenCalledWith(
      'txn-1',
      expect.objectContaining({
        status: TransactionStatus.APPROVED,
        paymentProviderTransactionId: 'ext-1',
        cardLastFour: '4242',
        cardBrand: 'VISA',
      }),
    );
    expect(deliveryRepository.createWithStockDecrement).toHaveBeenCalledWith(
      expect.objectContaining({ productId: 'prod-1', quantity: 2 }),
    );
    expect(paymentGateway.getTransaction).not.toHaveBeenCalled();
  });

  it('polls getTransaction while the gateway status stays PENDING', async () => {
    paymentGateway.tokenizeCard.mockResolvedValue({ token: 'tok_123' });
    paymentGateway.createTransaction.mockResolvedValue({
      providerTransactionId: 'ext-1',
      status: 'PENDING',
    });
    paymentGateway.getTransaction
      .mockResolvedValueOnce({ providerTransactionId: 'ext-1', status: 'PENDING' })
      .mockResolvedValueOnce({ providerTransactionId: 'ext-1', status: 'DECLINED' });

    const result = await useCase.execute({
      customerId: 'cust-1',
      productId: 'prod-1',
      quantity: 2,
      card,
    });

    expect(paymentGateway.getTransaction).toHaveBeenCalledTimes(2);
    expect(result.getValue()).toEqual({
      transactionId: 'txn-1',
      status: TransactionStatus.DECLINED,
      deliveryId: null,
    });
    expect(deliveryRepository.createWithStockDecrement).not.toHaveBeenCalled();
  });

  it('does not create a delivery when the transaction is DECLINED', async () => {
    paymentGateway.tokenizeCard.mockResolvedValue({ token: 'tok_123' });
    paymentGateway.createTransaction.mockResolvedValue({
      providerTransactionId: 'ext-1',
      status: 'DECLINED',
    });

    const result = await useCase.execute({
      customerId: 'cust-1',
      productId: 'prod-1',
      quantity: 2,
      card,
    });

    expect(result.getValue().status).toBe(TransactionStatus.DECLINED);
    expect(result.getValue().deliveryId).toBeNull();
    expect(deliveryRepository.createWithStockDecrement).not.toHaveBeenCalled();
  });

  it('maps an unrecognized gateway status to ERROR', async () => {
    paymentGateway.tokenizeCard.mockResolvedValue({ token: 'tok_123' });
    paymentGateway.createTransaction.mockResolvedValue({
      providerTransactionId: 'ext-1',
      status: 'SOME_UNKNOWN_STATUS',
    });

    const result = await useCase.execute({
      customerId: 'cust-1',
      productId: 'prod-1',
      quantity: 2,
      card,
    });

    expect(result.getValue().status).toBe(TransactionStatus.ERROR);
  });

  it('marks the transaction as ERROR and returns Failure GATEWAY_ERROR when tokenization fails', async () => {
    paymentGateway.tokenizeCard.mockRejectedValue(
      new PaymentGatewayError('card declined by issuer'),
    );

    const result = await useCase.execute({
      customerId: 'cust-1',
      productId: 'prod-1',
      quantity: 2,
      card,
    });

    expect(result.isFailure).toBe(true);
    expect(result.getError()).toEqual({
      type: 'GATEWAY_ERROR',
      message: 'card declined by issuer',
    });
    expect(transactionRepository.update).toHaveBeenCalledWith(
      'txn-1',
      expect.objectContaining({ status: TransactionStatus.ERROR }),
    );
    expect(deliveryRepository.createWithStockDecrement).not.toHaveBeenCalled();
  });

  it('marks the transaction as ERROR when createTransaction throws a non-gateway error', async () => {
    paymentGateway.tokenizeCard.mockResolvedValue({ token: 'tok_123' });
    paymentGateway.createTransaction.mockRejectedValue(new Error('network down'));

    const result = await useCase.execute({
      customerId: 'cust-1',
      productId: 'prod-1',
      quantity: 2,
      card,
    });

    expect(result.isFailure).toBe(true);
    expect(result.getError()).toEqual({
      type: 'GATEWAY_ERROR',
      message: 'Payment gateway error',
    });
  });

  it('keeps the payment APPROVED but returns deliveryId null when stock runs out at delivery time', async () => {
    paymentGateway.tokenizeCard.mockResolvedValue({ token: 'tok_123' });
    paymentGateway.createTransaction.mockResolvedValue({
      providerTransactionId: 'ext-1',
      status: 'APPROVED',
    });
    deliveryRepository.createWithStockDecrement.mockResolvedValue(null);

    const result = await useCase.execute({
      customerId: 'cust-1',
      productId: 'prod-1',
      quantity: 2,
      card,
    });

    expect(result.isSuccess).toBe(true);
    expect(result.getValue()).toEqual({
      transactionId: 'txn-1',
      status: TransactionStatus.APPROVED,
      deliveryId: null,
    });
  });
});
