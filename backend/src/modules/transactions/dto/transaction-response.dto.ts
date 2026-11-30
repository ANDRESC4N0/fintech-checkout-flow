import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionEntity, TransactionStatus } from '../../../domain/entities/transaction.entity';

export class TransactionResponseDto {
  @ApiProperty({ example: 'd20e3138-8238-4b78-b439-8766ad4622fc' })
  id: string;

  @ApiProperty({ example: 'd20e3138-8238-4b78-b439-8766ad4622fc' })
  customerId: string;

  @ApiProperty({ example: '6ae377ea-e042-47f3-ac0a-714c46a44200' })
  productId: string;

  @ApiProperty({ example: 1 })
  quantity: number;

  @ApiProperty({ example: 25990000, description: 'Snapshot del precio unitario en centavos COP' })
  unitPrice: number;

  @ApiProperty({ example: 500000 })
  baseFee: number;

  @ApiProperty({ example: 800000 })
  deliveryFee: number;

  @ApiProperty({ example: 27290000 })
  totalAmount: number;

  @ApiProperty({ example: 'COP' })
  currency: string;

  @ApiProperty({ enum: TransactionStatus, example: TransactionStatus.PENDING })
  status: TransactionStatus;

  @ApiProperty({ example: 'TXN-4f2b6c9a-1b3b-4a7a-9c3e-1a2b3c4d5e6f' })
  paymentReference: string;

  @ApiProperty({ example: 'b1946ac92492d2347c6235b4d2611184...' })
  integrityHash: string;

  @ApiPropertyOptional({ example: '4242', nullable: true })
  cardLastFour: string | null;

  @ApiPropertyOptional({ example: 'VISA', nullable: true })
  cardBrand: string | null;

  @ApiPropertyOptional({ nullable: true })
  errorReason: string | null;

  static fromEntity(
    entity: TransactionEntity,
    integrityHash: string,
  ): TransactionResponseDto {
    const dto = new TransactionResponseDto();
    dto.id = entity.id;
    dto.customerId = entity.customerId;
    dto.productId = entity.productId;
    dto.quantity = entity.quantity;
    dto.unitPrice = entity.unitPrice;
    dto.baseFee = entity.baseFee;
    dto.deliveryFee = entity.deliveryFee;
    dto.totalAmount = entity.totalAmount;
    dto.currency = entity.currency;
    dto.status = entity.status;
    dto.paymentReference = entity.paymentReference;
    dto.integrityHash = integrityHash;
    dto.cardLastFour = entity.cardLastFour;
    dto.cardBrand = entity.cardBrand;
    dto.errorReason = entity.errorReason;
    return dto;
  }
}
