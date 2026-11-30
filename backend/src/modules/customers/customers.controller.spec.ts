import { Test, TestingModule } from '@nestjs/testing';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { CustomerResponseDto } from './dto/customer-response.dto';
import { CreateCustomerDto } from './dto/create-customer.dto';

describe('CustomersController', () => {
  let controller: CustomersController;
  const customersService = {
    upsertByEmail: jest.fn(),
    findById: jest.fn(),
  };

  const buildResponseDto = (): CustomerResponseDto => ({
    id: 'd20e3138-8238-4b78-b439-8766ad4622fc',
    fullName: 'Juana Pérez',
    email: 'juana@example.com',
    phone: null,
    address: 'Calle 123 # 45-67',
    city: 'Bogotá',
    department: null,
  });

  const buildDto = (): CreateCustomerDto => ({
    fullName: 'Juana Pérez',
    email: 'juana@example.com',
    address: 'Calle 123 # 45-67',
    city: 'Bogotá',
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomersController],
      providers: [{ provide: CustomersService, useValue: customersService }],
    }).compile();

    controller = module.get<CustomersController>(CustomersController);
  });

  it('create delegates to the service upsert', async () => {
    customersService.upsertByEmail.mockResolvedValue(buildResponseDto());

    const result = await controller.create(buildDto());

    expect(result).toEqual(buildResponseDto());
    expect(customersService.upsertByEmail).toHaveBeenCalledWith(buildDto());
  });

  it('findById delegates to the service with the given id', async () => {
    customersService.findById.mockResolvedValue(buildResponseDto());

    const result = await controller.findById('d20e3138-8238-4b78-b439-8766ad4622fc');

    expect(result).toEqual(buildResponseDto());
    expect(customersService.findById).toHaveBeenCalledWith(
      'd20e3138-8238-4b78-b439-8766ad4622fc',
    );
  });
});
