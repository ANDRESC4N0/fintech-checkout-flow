import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DeliveryEntity, DeliveryStatus } from '../../../domain/entities/delivery.entity';

export class DeliveryResponseDto {
  @ApiProperty({ example: 'd20e3138-8238-4b78-b439-8766ad4622fc' })
  id: string;

  @ApiProperty({ example: 'd20e3138-8238-4b78-b439-8766ad4622fc' })
  transactionId: string;

  @ApiProperty({ example: 'd20e3138-8238-4b78-b439-8766ad4622fc' })
  customerId: string;

  @ApiProperty({ example: '6ae377ea-e042-47f3-ac0a-714c46a44200' })
  productId: string;

  @ApiProperty({ example: 1 })
  quantity: number;

  @ApiProperty({ example: 'Juana Pérez' })
  fullName: string;

  @ApiProperty({ example: 'Calle 123 # 45-67' })
  address: string;

  @ApiProperty({ example: 'Bogotá' })
  city: string;

  @ApiPropertyOptional({ example: '+573001234567', nullable: true })
  phone: string | null;

  @ApiProperty({ enum: DeliveryStatus, example: DeliveryStatus.PENDING })
  status: DeliveryStatus;

  @ApiPropertyOptional({ nullable: true })
  notes: string | null;

  static fromEntity(entity: DeliveryEntity): DeliveryResponseDto {
    const dto = new DeliveryResponseDto();
    dto.id = entity.id;
    dto.transactionId = entity.transactionId;
    dto.customerId = entity.customerId;
    dto.productId = entity.productId;
    dto.quantity = entity.quantity;
    dto.fullName = entity.fullName;
    dto.address = entity.address;
    dto.city = entity.city;
    dto.phone = entity.phone;
    dto.status = entity.status;
    dto.notes = entity.notes;
    return dto;
  }
}
