import { Test, TestingModule } from '@nestjs/testing';
import { DeliveriesController } from './deliveries.controller';
import { DeliveriesService } from './deliveries.service';
import { DeliveryResponseDto } from './dto/delivery-response.dto';
import { DeliveryStatus } from '../../domain/entities/delivery.entity';

describe('DeliveriesController', () => {
  let controller: DeliveriesController;
  const deliveriesService = {
    create: jest.fn(),
    findById: jest.fn(),
  };

  const buildResponseDto = (): DeliveryResponseDto => ({
    id: 'deliv-1',
    transactionId: 'txn-1',
    customerId: 'cust-1',
    productId: 'prod-1',
    quantity: 2,
    fullName: 'Laura Gómez',
    address: 'Cra 50 #10-20',
    city: 'Medellín',
    phone: '+573009998888',
    status: DeliveryStatus.PENDING,
    notes: null,
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeliveriesController],
      providers: [{ provide: DeliveriesService, useValue: deliveriesService }],
    }).compile();

    controller = module.get<DeliveriesController>(DeliveriesController);
  });

  it('create delegates to the service', async () => {
    deliveriesService.create.mockResolvedValue(buildResponseDto());

    const dto = { transactionId: 'txn-1' };
    const result = await controller.create(dto);

    expect(result).toEqual(buildResponseDto());
    expect(deliveriesService.create).toHaveBeenCalledWith(dto);
  });

  it('findById delegates to the service', async () => {
    deliveriesService.findById.mockResolvedValue(buildResponseDto());

    const result = await controller.findById('deliv-1');

    expect(result).toEqual(buildResponseDto());
    expect(deliveriesService.findById).toHaveBeenCalledWith('deliv-1');
  });
});
