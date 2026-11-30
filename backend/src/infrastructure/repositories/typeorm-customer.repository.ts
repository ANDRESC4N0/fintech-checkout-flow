import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CustomerEntity } from '../../domain/entities/customer.entity';
import { CustomerRepositoryPort } from '../../domain/ports/customer-repository.port';

@Injectable()
export class TypeOrmCustomerRepository implements CustomerRepositoryPort {
  constructor(
    @InjectRepository(CustomerEntity)
    private readonly repository: Repository<CustomerEntity>,
  ) {}

  findByEmail(email: string): Promise<CustomerEntity | null> {
    return this.repository.findOne({ where: { email } });
  }

  findById(id: string): Promise<CustomerEntity | null> {
    return this.repository.findOne({ where: { id } });
  }

  async save(customer: Partial<CustomerEntity>): Promise<CustomerEntity> {
    return this.repository.save(this.repository.create(customer));
  }
}
