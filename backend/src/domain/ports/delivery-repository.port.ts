import { DeliveryEntity } from '../entities/delivery.entity';

export const DELIVERY_REPOSITORY_PORT = Symbol('DELIVERY_REPOSITORY_PORT');

export interface CreateDeliveryWithStockDecrementParams {
  delivery: Partial<DeliveryEntity>;
  productId: string;
  quantity: number;
}

export interface DeliveryRepositoryPort {
  // Decrements stock and inserts the delivery in one DB transaction; returns null (no side effects) if stock is insufficient.
  createWithStockDecrement(
    params: CreateDeliveryWithStockDecrementParams,
  ): Promise<DeliveryEntity | null>;
  findById(id: string): Promise<DeliveryEntity | null>;
  findByTransactionId(transactionId: string): Promise<DeliveryEntity | null>;
}
