import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TransactionEntity } from '../../domain/entities/transaction.entity';
import { TransactionRepositoryPort } from '../../domain/ports/transaction-repository.port';

@Injectable()
export class TypeOrmTransactionRepository implements TransactionRepositoryPort {
  constructor(
    @InjectRepository(TransactionEntity)
    private readonly repository: Repository<TransactionEntity>,
  ) {}

  async create(data: Partial<TransactionEntity>): Promise<TransactionEntity> {
    return this.repository.save(this.repository.create(data));
  }

  findById(id: string): Promise<TransactionEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  async update(
    id: string,
    data: Partial<TransactionEntity>,
  ): Promise<TransactionEntity | null> {
    const existing = await this.repository.findOne({ where: { id } });
    if (!existing) {
      return null;
    }
    return this.repository.save({ ...existing, ...data });
  }
}
