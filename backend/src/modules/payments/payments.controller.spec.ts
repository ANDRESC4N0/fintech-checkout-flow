import { Test, TestingModule } from '@nestjs/testing';
import {
  BadGatewayException,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { ProcessPaymentUseCase } from '../../domain/use-cases/process-payment.use-case';
import { Failure, Success } from '../../domain/result';
import { TransactionStatus } from '../../domain/entities/transaction.entity';

describe('PaymentsController', () => {
  let controller: PaymentsController;
  const processPaymentUseCase = { execute: jest.fn() };

  const dto = {
    customerId: 'cust-1',
    productId: 'prod-1',
    quantity: 1,
    cardToken: 'tok_123',
    cardLastFour: '4242',
    cardBrand: 'VISA',
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymentsController],
      providers: [
        { provide: ProcessPaymentUseCase, useValue: processPaymentUseCase },
      ],
    }).compile();

    controller = module.get<PaymentsController>(PaymentsController);
  });

  it('returns the payment result on success', async () => {
    const output = {
      transactionId: 'txn-1',
      status: TransactionStatus.APPROVED,
      deliveryId: 'deliv-1',
    };
    processPaymentUseCase.execute.mockResolvedValue(Success(output));

    const result = await controller.create(dto as any);

    expect(result).toEqual(output);
    expect(processPaymentUseCase.execute).toHaveBeenCalledWith({
      customerId: dto.customerId,
      productId: dto.productId,
      quantity: dto.quantity,
      cardToken: dto.cardToken,
      cardLastFour: dto.cardLastFour,
      cardBrand: dto.cardBrand,
    });
  });

  it('maps CUSTOMER_NOT_FOUND to NotFoundException', async () => {
    processPaymentUseCase.execute.mockResolvedValue(
      Failure({ type: 'CUSTOMER_NOT_FOUND' }),
    );

    await expect(controller.create(dto as any)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('maps PRODUCT_NOT_FOUND to NotFoundException', async () => {
    processPaymentUseCase.execute.mockResolvedValue(
      Failure({ type: 'PRODUCT_NOT_FOUND' }),
    );

    await expect(controller.create(dto as any)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('maps INSUFFICIENT_STOCK to BadRequestException', async () => {
    processPaymentUseCase.execute.mockResolvedValue(
      Failure({ type: 'INSUFFICIENT_STOCK' }),
    );

    await expect(controller.create(dto as any)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('maps GATEWAY_ERROR to BadGatewayException', async () => {
    processPaymentUseCase.execute.mockResolvedValue(
      Failure({ type: 'GATEWAY_ERROR', message: 'boom' }),
    );

    await expect(controller.create(dto as any)).rejects.toThrow(
      BadGatewayException,
    );
  });
});
