import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CustomerEntity } from '../../../domain/entities/customer.entity';

export class CustomerResponseDto {
  @ApiProperty({ example: 'd20e3138-8238-4b78-b439-8766ad4622fc' })
  id: string;

  @ApiProperty({ example: 'Juana Pérez' })
  fullName: string;

  @ApiProperty({ example: 'juana.perez@example.com' })
  email: string;

  @ApiPropertyOptional({ example: '+573001234567', nullable: true })
  phone: string | null;

  @ApiProperty({ example: 'Calle 123 # 45-67' })
  address: string;

  @ApiProperty({ example: 'Bogotá' })
  city: string;

  @ApiPropertyOptional({ example: 'Cundinamarca', nullable: true })
  department: string | null;

  static fromEntity(entity: CustomerEntity): CustomerResponseDto {
    const dto = new CustomerResponseDto();
    dto.id = entity.id;
    dto.fullName = entity.fullName;
    dto.email = entity.email;
    dto.phone = entity.phone;
    dto.address = entity.address;
    dto.city = entity.city;
    dto.department = entity.department;
    return dto;
  }
}
