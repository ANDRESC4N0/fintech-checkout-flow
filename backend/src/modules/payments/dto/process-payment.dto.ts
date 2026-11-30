import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsUUID, Min, ValidateNested } from 'class-validator';
import { CardDataDto } from './card-data.dto';

export class ProcessPaymentDto {
  @ApiProperty({ example: 'd20e3138-8238-4b78-b439-8766ad4622fc' })
  @IsUUID()
  customerId: string;

  @ApiProperty({ example: '6ae377ea-e042-47f3-ac0a-714c46a44200' })
  @IsUUID()
  productId: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({ type: CardDataDto })
  @ValidateNested()
  @Type(() => CardDataDto)
  card: CardDataDto;
}
