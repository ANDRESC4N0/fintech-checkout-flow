import { ApiProperty } from '@nestjs/swagger';
import { ProductEntity } from '../../../domain/entities/product.entity';

export class ProductResponseDto {
  @ApiProperty({ example: 'd20e3138-8238-4b78-b439-8766ad4622fc' })
  id: string;

  @ApiProperty({ example: 'Audífonos Inalámbricos' })
  name: string;

  @ApiProperty({
    example: 'Audífonos inalámbricos tipo diadema con cancelación activa de ruido y hasta 30 horas de batería.',
  })
  description: string;

  @ApiProperty({ example: 25990000, description: 'Precio en centavos COP' })
  price: number;

  @ApiProperty({ example: 15 })
  stock: number;

  @ApiProperty({
    example: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&h=600&fit=crop&q=80',
    nullable: true,
  })
  imageUrl: string | null;

  static fromEntity(entity: ProductEntity): ProductResponseDto {
    const dto = new ProductResponseDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.description = entity.description;
    dto.price = entity.price;
    dto.stock = entity.stock;
    dto.imageUrl = entity.imageUrl;
    return dto;
  }
}
