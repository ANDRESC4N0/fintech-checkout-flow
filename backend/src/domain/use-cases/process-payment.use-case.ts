import { randomUUID } from 'crypto';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  PRODUCT_REPOSITORY_PORT,
  ProductRepositoryPort,
} from '../ports/product-repository.port';
import {
  CUSTOMER_REPOSITORY_PORT,
  CustomerRepositoryPort,
} from '../ports/customer-repository.port';
import {
  TRANSACTION_REPOSITORY_PORT,
  TransactionRepositoryPort,
} from '../ports/transaction-repository.port';
import {
  DELIVERY_REPOSITORY_PORT,
  DeliveryRepositoryPort,
} from '../ports/delivery-repository.port';
import {
  PAYMENT_GATEWAY_PORT,
  PaymentGatewayError,
  PaymentGatewayPort,
  TokenizeCardInput,
} from '../ports/payment-gateway.port';
import { TransactionStatus } from '../entities/transaction.entity';
import { DeliveryStatus } from '../entities/delivery.entity';
import { BASE_FEE_CENTS, DELIVERY_FEE_CENTS } from '../constants/fees.constants';
import { calculateIntegrityHash } from '../../common/utils/integrity-hash.util';
import { detectCardBrand } from '../../common/utils/detect-card-brand.util';
import { Failure, Result, Success } from '../result';

export interface ProcessPaymentInput {
  customerId: string;
  productId: string;
  quantity: number;
  card: TokenizeCardInput;
}

export interface ProcessPaymentOutput {
  transactionId: string;
  status: TransactionStatus;
  deliveryId: string | null;
}

export type ProcessPaymentError =
  | { type: 'CUSTOMER_NOT_FOUND' }
  | { type: 'PRODUCT_NOT_FOUND' }
  | { type: 'INSUFFICIENT_STOCK' }
  | { type: 'GATEWAY_ERROR'; message: string };

const POLL_MAX_ATTEMPTS = 5;
const POLL_DELAY_MS = 1500;

@Injectable()
export class ProcessPaymentUseCase {
  constructor(
    @Inject(PRODUCT_REPOSITORY_PORT)
    private readonly productRepository: ProductRepositoryPort,
    @Inject(CUSTOMER_REPOSITORY_PORT)
    private readonly customerRepository: CustomerRepositoryPort,
    @Inject(TRANSACTION_REPOSITORY_PORT)
    private readonly transactionRepository: TransactionRepositoryPort,
    @Inject(DELIVERY_REPOSITORY_PORT)
    private readonly deliveryRepository: DeliveryRepositoryPort,
    @Inject(PAYMENT_GATEWAY_PORT)
    private readonly paymentGateway: PaymentGatewayPort,
    private readonly configService: ConfigService,
  ) {}

  async execute(
    input: ProcessPaymentInput,
  ): Promise<Result<ProcessPaymentOutput, ProcessPaymentError>> {
    const customer = await this.customerRepository.findById(input.customerId);
    if (!customer) {
      return Failure({ type: 'CUSTOMER_NOT_FOUND' });
    }

    const product = await this.productRepository.findById(input.productId);
    if (!product) {
      return Failure({ type: 'PRODUCT_NOT_FOUND' });
    }

    if (product.stock < input.quantity) {
      return Failure({ type: 'INSUFFICIENT_STOCK' });
    }

    const unitPrice = product.price;
    const totalAmount = unitPrice * input.quantity + BASE_FEE_CENTS + DELIVERY_FEE_CENTS;
    const currency = 'COP';
    const paymentReference = `TXN-${randomUUID()}`;
    const integritySecret =
      this.configService.get<string>('PAYMENT_PROVIDER_INTEGRITY_SECRET') ?? '';
    const signature = calculateIntegrityHash(
      paymentReference,
      totalAmount,
      currency,
      integritySecret,
    );

    const transaction = await this.transactionRepository.create({
      customerId: input.customerId,
      productId: input.productId,
      quantity: input.quantity,
      unitPrice,
      baseFee: BASE_FEE_CENTS,
      deliveryFee: DELIVERY_FEE_CENTS,
      totalAmount,
      currency,
      status: TransactionStatus.PENDING,
      paymentReference,
      paymentMethodType: 'CARD',
    });

    let finalStatus: TransactionStatus;
    let providerTransactionId: string | null = null;

    try {
      const tokenized = await this.paymentGateway.tokenizeCard(input.card);

      const gatewayTransaction = await this.paymentGateway.createTransaction({
        amountInCents: totalAmount,
        currency,
        customerEmail: customer.email,
        reference: paymentReference,
        signature,
        cardToken: tokenized.token,
        installments: 1,
      });

      providerTransactionId = gatewayTransaction.providerTransactionId;
      finalStatus = await this.resolveFinalStatus(
        gatewayTransaction.status,
        providerTransactionId,
      );
    } catch (error) {
      const message =
        error instanceof PaymentGatewayError ? error.message : 'Payment gateway error';
      await this.transactionRepository.update(transaction.id, {
        status: TransactionStatus.ERROR,
        errorReason: message,
      });
      return Failure({ type: 'GATEWAY_ERROR', message });
    }

    const updatedTransaction = await this.transactionRepository.update(transaction.id, {
      status: finalStatus,
      paymentProviderTransactionId: providerTransactionId,
      cardLastFour: input.card.number.slice(-4),
      cardBrand: detectCardBrand(input.card.number),
    });

    let deliveryId: string | null = null;
    if (finalStatus === TransactionStatus.APPROVED && updatedTransaction) {
      const delivery = await this.deliveryRepository.createWithStockDecrement({
        delivery: {
          transactionId: updatedTransaction.id,
          customerId: input.customerId,
          productId: input.productId,
          quantity: input.quantity,
          fullName: customer.fullName,
          address: customer.address,
          city: customer.city,
          phone: customer.phone,
          status: DeliveryStatus.PENDING,
        },
        productId: input.productId,
        quantity: input.quantity,
      });
      deliveryId = delivery?.id ?? null;
    }

    return Success({
      transactionId: transaction.id,
      status: finalStatus,
      deliveryId,
    });
  }

  private async resolveFinalStatus(
    initialStatus: string,
    providerTransactionId: string,
  ): Promise<TransactionStatus> {
    let status = initialStatus;
    let attempts = 0;

    while (status === 'PENDING' && attempts < POLL_MAX_ATTEMPTS) {
      await this.wait(POLL_DELAY_MS);
      const polled = await this.paymentGateway.getTransaction(providerTransactionId);
      status = polled.status;
      attempts += 1;
    }

    return this.mapGatewayStatus(status);
  }

  private mapGatewayStatus(status: string): TransactionStatus {
    if (status in TransactionStatus) {
      return TransactionStatus[status as keyof typeof TransactionStatus];
    }
    return TransactionStatus.ERROR;
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
