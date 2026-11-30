import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CUSTOMER_REPOSITORY_PORT } from '../../domain/ports/customer-repository.port';
import { CustomerEntity } from '../../domain/entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';

describe('CustomersService', () => {
  let service: CustomersService;
  const customerRepository = {
    findByEmail: jest.fn(),
    findById: jest.fn(),
    save: jest.fn(),
  };

  const buildCustomer = (overrides: Partial<CustomerEntity> = {}): CustomerEntity => ({
    id: 'd20e3138-8238-4b78-b439-8766ad4622fc',
    fullName: 'Juana Pérez',
    email: 'juana@example.com',
    phone: '+573001234567',
    address: 'Calle 123 # 45-67',
    city: 'Bogotá',
    department: 'Cundinamarca',
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });

  const buildDto = (overrides: Partial<CreateCustomerDto> = {}): CreateCustomerDto => ({
    fullName: 'Juana Pérez',
    email: 'juana@example.com',
    address: 'Calle 123 # 45-67',
    city: 'Bogotá',
    ...overrides,
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomersService,
        { provide: CUSTOMER_REPOSITORY_PORT, useValue: customerRepository },
      ],
    }).compile();

    service = module.get<CustomersService>(CustomersService);
  });

  describe('upsertByEmail', () => {
    it('creates a new customer when the email does not exist yet', async () => {
      customerRepository.findByEmail.mockResolvedValue(null);
      customerRepository.save.mockResolvedValue(buildCustomer());

      const result = await service.upsertByEmail(buildDto());

      expect(customerRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'juana@example.com', fullName: 'Juana Pérez' }),
      );
      expect(result.id).toBe('d20e3138-8238-4b78-b439-8766ad4622fc');
    });

    it('updates the existing customer (same id) when the email already exists', async () => {
      const existing = buildCustomer({ city: 'Bogotá' });
      customerRepository.findByEmail.mockResolvedValue(existing);
      customerRepository.save.mockResolvedValue({ ...existing, city: 'Medellín' });

      const result = await service.upsertByEmail(buildDto({ city: 'Medellín' }));

      expect(customerRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({ id: existing.id, city: 'Medellín' }),
      );
      expect(result.city).toBe('Medellín');
    });
  });

  describe('findById', () => {
    it('returns the mapped customer when found', async () => {
      customerRepository.findById.mockResolvedValue(buildCustomer());

      const result = await service.findById('d20e3138-8238-4b78-b439-8766ad4622fc');

      expect(result.email).toBe('juana@example.com');
    });

    it('throws NotFoundException when the customer does not exist', async () => {
      customerRepository.findById.mockResolvedValue(null);

      await expect(service.findById('missing-id')).rejects.toThrow(NotFoundException);
    });
  });
});
