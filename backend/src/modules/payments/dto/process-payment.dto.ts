import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsString, IsUUID, Min } from 'class-validator';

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

  @ApiProperty({
    example: 'tok_stagtest_5113_1ec28170010d742D1f7595b5DdCd2c2E',
    description: 'Card token issued client-side by the payment gateway',
  })
  @IsString()
  cardToken: string;

  @ApiProperty({ example: '4242' })
  @IsString()
  cardLastFour: string;

  @ApiProperty({ example: 'VISA' })
  @IsString()
  cardBrand: string;
}
