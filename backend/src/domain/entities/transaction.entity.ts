import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CustomerEntity } from './customer.entity';
import { ProductEntity } from './product.entity';

export enum TransactionStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  DECLINED = 'DECLINED',
  ERROR = 'ERROR',
  VOIDED = 'VOIDED',
}

@Entity('transactions')
@Index('idx_transactions_status', ['status'])
@Index('idx_transactions_customer_id', ['customerId'])
export class TransactionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'customer_id' })
  customerId: string;

  @ManyToOne(() => CustomerEntity)
  @JoinColumn({ name: 'customer_id' })
  customer: CustomerEntity;

  @Column({ type: 'uuid', name: 'product_id' })
  productId: string;

  @ManyToOne(() => ProductEntity)
  @JoinColumn({ name: 'product_id' })
  product: ProductEntity;

  @Column({ type: 'int', default: 1 })
  quantity: number;

  @Column({ type: 'int', name: 'unit_price' })
  unitPrice: number;

  @Column({ type: 'int', name: 'base_fee' })
  baseFee: number;

  @Column({ type: 'int', name: 'delivery_fee' })
  deliveryFee: number;

  @Column({ type: 'int', name: 'total_amount' })
  totalAmount: number;

  @Column({ type: 'varchar', length: 3, default: 'COP' })
  currency: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: TransactionStatus.PENDING,
  })
  status: TransactionStatus;

  @Column({
    type: 'varchar',
    length: 100,
    name: 'payment_provider_transaction_id',
    nullable: true,
  })
  paymentProviderTransactionId: string | null;

  @Index('idx_transactions_reference', { unique: true })
  @Column({ type: 'varchar', length: 100, name: 'payment_reference', unique: true })
  paymentReference: string;

  @Column({
    type: 'varchar',
    length: 50,
    name: 'payment_method_type',
    default: 'CARD',
  })
  paymentMethodType: string;

  @Column({ type: 'varchar', length: 4, name: 'card_last_four', nullable: true })
  cardLastFour: string | null;

  @Column({ type: 'varchar', length: 20, name: 'card_brand', nullable: true })
  cardBrand: string | null;

  @Column({ type: 'text', name: 'error_reason', nullable: true })
  errorReason: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
