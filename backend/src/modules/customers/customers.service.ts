import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  CUSTOMER_REPOSITORY_PORT,
  CustomerRepositoryPort,
} from '../../domain/ports/customer-repository.port';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { CustomerResponseDto } from './dto/customer-response.dto';

@Injectable()
export class CustomersService {
  constructor(
    @Inject(CUSTOMER_REPOSITORY_PORT)
    private readonly customerRepository: CustomerRepositoryPort,
  ) {}

  async upsertByEmail(dto: CreateCustomerDto): Promise<CustomerResponseDto> {
    const existing = await this.customerRepository.findByEmail(dto.email);

    const saved = await this.customerRepository.save({
      ...existing,
      fullName: dto.fullName,
      email: dto.email,
      phone: dto.phone ?? null,
      address: dto.address,
      city: dto.city,
      department: dto.department ?? null,
    });

    return CustomerResponseDto.fromEntity(saved);
  }

  async findById(id: string): Promise<CustomerResponseDto> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) {
      throw new NotFoundException(`Customer with id ${id} not found`);
    }
    return CustomerResponseDto.fromEntity(customer);
  }
}
