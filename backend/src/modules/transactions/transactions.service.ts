import { randomUUID } from 'crypto';
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  TRANSACTION_REPOSITORY_PORT,
  TransactionRepositoryPort,
} from '../../domain/ports/transaction-repository.port';
import {
  PRODUCT_REPOSITORY_PORT,
  ProductRepositoryPort,
} from '../../domain/ports/product-repository.port';
import {
  CUSTOMER_REPOSITORY_PORT,
  CustomerRepositoryPort,
} from '../../domain/ports/customer-repository.port';
import { TransactionEntity, TransactionStatus } from '../../domain/entities/transaction.entity';
import { calculateIntegrityHash } from '../../common/utils/integrity-hash.util';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { TransactionResponseDto } from './dto/transaction-response.dto';
import { BASE_FEE_CENTS, DELIVERY_FEE_CENTS } from '../../domain/constants/fees.constants';

@Injectable()
export class TransactionsService {
  constructor(
    @Inject(TRANSACTION_REPOSITORY_PORT)
    private readonly transactionRepository: TransactionRepositoryPort,
    @Inject(PRODUCT_REPOSITORY_PORT)
    private readonly productRepository: ProductRepositoryPort,
    @Inject(CUSTOMER_REPOSITORY_PORT)
    private readonly customerRepository: CustomerRepositoryPort,
    private readonly configService: ConfigService,
  ) {}

  async create(dto: CreateTransactionDto): Promise<TransactionResponseDto> {
    const customer = await this.customerRepository.findById(dto.customerId);
    if (!customer) {
      throw new NotFoundException(`Customer with id ${dto.customerId} not found`);
    }

    const product = await this.productRepository.findById(dto.productId);
    if (!product) {
      throw new NotFoundException(`Product with id ${dto.productId} not found`);
    }

    const quantity = dto.quantity ?? 1;
    if (product.stock < quantity) {
      throw new BadRequestException('Insufficient stock for the requested quantity');
    }

    const unitPrice = product.price;
    const totalAmount = unitPrice * quantity + BASE_FEE_CENTS + DELIVERY_FEE_CENTS;
    const currency = 'COP';
    const paymentReference = `TXN-${randomUUID()}`;

    const transaction = await this.transactionRepository.create({
      customerId: dto.customerId,
      productId: dto.productId,
      quantity,
      unitPrice,
      baseFee: BASE_FEE_CENTS,
      deliveryFee: DELIVERY_FEE_CENTS,
      totalAmount,
      currency,
      status: TransactionStatus.PENDING,
      paymentReference,
      paymentMethodType: 'CARD',
    });

    return this.toResponseDto(transaction);
  }

  async findById(id: string): Promise<TransactionResponseDto> {
    const transaction = await this.transactionRepository.findById(id);
    if (!transaction) {
      throw new NotFoundException(`Transaction with id ${id} not found`);
    }
    return this.toResponseDto(transaction);
  }

  async update(id: string, dto: UpdateTransactionDto): Promise<TransactionResponseDto> {
    const updated = await this.transactionRepository.update(id, dto);
    if (!updated) {
      throw new NotFoundException(`Transaction with id ${id} not found`);
    }
    return this.toResponseDto(updated);
  }

  private toResponseDto(transaction: TransactionEntity): TransactionResponseDto {
    const secret = this.configService.get<string>('PAYMENT_PROVIDER_INTEGRITY_SECRET') ?? '';
    const integrityHash = calculateIntegrityHash(
      transaction.paymentReference,
      transaction.totalAmount,
      transaction.currency,
      secret,
    );
    return TransactionResponseDto.fromEntity(transaction, integrityHash);
  }
}
