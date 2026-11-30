import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TransactionStatus } from '../../../domain/entities/transaction.entity';

export class PaymentResultDto {
  @ApiProperty({ example: 'd20e3138-8238-4b78-b439-8766ad4622fc' })
  transactionId: string;

  @ApiProperty({ enum: TransactionStatus, example: TransactionStatus.APPROVED })
  status: TransactionStatus;

  @ApiPropertyOptional({ nullable: true })
  deliveryId: string | null;
}
