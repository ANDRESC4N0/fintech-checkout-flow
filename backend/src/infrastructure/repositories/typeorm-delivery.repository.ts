import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { DeliveryEntity } from '../../domain/entities/delivery.entity';
import { ProductEntity } from '../../domain/entities/product.entity';
import {
  CreateDeliveryWithStockDecrementParams,
  DeliveryRepositoryPort,
} from '../../domain/ports/delivery-repository.port';

@Injectable()
export class TypeOrmDeliveryRepository implements DeliveryRepositoryPort {
  constructor(
    @InjectRepository(DeliveryEntity)
    private readonly repository: Repository<DeliveryEntity>,
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  async createWithStockDecrement({
    delivery,
    productId,
    quantity,
  }: CreateDeliveryWithStockDecrementParams): Promise<DeliveryEntity | null> {
    return this.dataSource.transaction(async (manager) => {
      const updateResult = await manager
        .createQueryBuilder()
        .update(ProductEntity)
        .set({ stock: () => 'stock - :qty' })
        .where('id = :id', { id: productId })
        .andWhere('stock >= :qty', { qty: quantity })
        .setParameters({ qty: quantity, id: productId })
        .execute();

      if (!updateResult.affected) {
        return null;
      }

      const created = manager.create(DeliveryEntity, delivery);
      return manager.save(DeliveryEntity, created);
    });
  }

  findById(id: string): Promise<DeliveryEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  findByTransactionId(transactionId: string): Promise<DeliveryEntity | null> {
    return this.repository.findOne({ where: { transactionId } });
  }
}
