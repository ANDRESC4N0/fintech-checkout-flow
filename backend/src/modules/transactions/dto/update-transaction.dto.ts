import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { TransactionStatus } from '../../../domain/entities/transaction.entity';

export class UpdateTransactionDto {
  @ApiPropertyOptional({ enum: TransactionStatus, example: TransactionStatus.APPROVED })
  @IsOptional()
  @IsEnum(TransactionStatus)
  status?: TransactionStatus;

  @ApiPropertyOptional({ example: 'ext-12345' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  paymentProviderTransactionId?: string;

  @ApiPropertyOptional({ example: '4242' })
  @IsOptional()
  @IsString()
  @MaxLength(4)
  cardLastFour?: string;

  @ApiPropertyOptional({ example: 'VISA' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  cardBrand?: string;

  @ApiPropertyOptional({ example: 'Insufficient funds' })
  @IsOptional()
  @IsString()
  errorReason?: string;
}
