import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { IsInt, IsOptional, IsUUID, Min } from 'class-validator';

export class CreateTransactionDto {
  @ApiProperty({ example: 'd20e3138-8238-4b78-b439-8766ad4622fc' })
  @IsUUID()
  customerId: string;

  @ApiProperty({ example: '6ae377ea-e042-47f3-ac0a-714c46a44200' })
  @IsUUID()
  productId: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;
}
