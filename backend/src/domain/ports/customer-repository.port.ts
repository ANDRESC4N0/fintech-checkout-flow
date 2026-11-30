import { CustomerEntity } from '../entities/customer.entity';

export const CUSTOMER_REPOSITORY_PORT = Symbol('CUSTOMER_REPOSITORY_PORT');

export interface CustomerRepositoryPort {
  findByEmail(email: string): Promise<CustomerEntity | null>;
  findById(id: string): Promise<CustomerEntity | null>;
  save(customer: Partial<CustomerEntity>): Promise<CustomerEntity>;
}
