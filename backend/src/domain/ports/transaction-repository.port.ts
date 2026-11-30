import { TransactionEntity } from '../entities/transaction.entity';

export const TRANSACTION_REPOSITORY_PORT = Symbol('TRANSACTION_REPOSITORY_PORT');

export interface TransactionRepositoryPort {
  create(data: Partial<TransactionEntity>): Promise<TransactionEntity>;
  findById(id: string): Promise<TransactionEntity | null>;
  update(id: string, data: Partial<TransactionEntity>): Promise<TransactionEntity | null>;
}
