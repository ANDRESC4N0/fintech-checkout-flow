import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  DELIVERY_REPOSITORY_PORT,
  DeliveryRepositoryPort,
} from '../../domain/ports/delivery-repository.port';
import {
  TRANSACTION_REPOSITORY_PORT,
  TransactionRepositoryPort,
} from '../../domain/ports/transaction-repository.port';
import {
  CUSTOMER_REPOSITORY_PORT,
  CustomerRepositoryPort,
} from '../../domain/ports/customer-repository.port';
import { DeliveryStatus } from '../../domain/entities/delivery.entity';
import { TransactionStatus } from '../../domain/entities/transaction.entity';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { DeliveryResponseDto } from './dto/delivery-response.dto';

@Injectable()
export class DeliveriesService {
  constructor(
    @Inject(DELIVERY_REPOSITORY_PORT)
    private readonly deliveryRepository: DeliveryRepositoryPort,
    @Inject(TRANSACTION_REPOSITORY_PORT)
    private readonly transactionRepository: TransactionRepositoryPort,
    @Inject(CUSTOMER_REPOSITORY_PORT)
    private readonly customerRepository: CustomerRepositoryPort,
  ) {}

  async create(dto: CreateDeliveryDto): Promise<DeliveryResponseDto> {
    const transaction = await this.transactionRepository.findById(dto.transactionId);
    if (!transaction) {
      throw new NotFoundException(`Transaction with id ${dto.transactionId} not found`);
    }

    if (transaction.status !== TransactionStatus.APPROVED) {
      throw new BadRequestException(
        'A delivery can only be created for an APPROVED transaction',
      );
    }

    const existingDelivery = await this.deliveryRepository.findByTransactionId(
      dto.transactionId,
    );
    if (existingDelivery) {
      throw new ConflictException('A delivery already exists for this transaction');
    }

    const customer = await this.customerRepository.findById(transaction.customerId);
    if (!customer) {
      throw new NotFoundException(`Customer with id ${transaction.customerId} not found`);
    }

    const delivery = await this.deliveryRepository.createWithStockDecrement({
      delivery: {
        transactionId: transaction.id,
        customerId: transaction.customerId,
        productId: transaction.productId,
        quantity: transaction.quantity,
        fullName: customer.fullName,
        address: customer.address,
        city: customer.city,
        phone: customer.phone,
        status: DeliveryStatus.PENDING,
      },
      productId: transaction.productId,
      quantity: transaction.quantity,
    });

    if (!delivery) {
      throw new BadRequestException('Insufficient stock to fulfill this delivery');
    }

    return DeliveryResponseDto.fromEntity(delivery);
  }

  async findById(id: string): Promise<DeliveryResponseDto> {
    const delivery = await this.deliveryRepository.findById(id);
    if (!delivery) {
      throw new NotFoundException(`Delivery with id ${id} not found`);
    }
    return DeliveryResponseDto.fromEntity(delivery);
  }
}
