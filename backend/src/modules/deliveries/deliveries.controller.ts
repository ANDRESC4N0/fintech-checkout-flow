import { Body, Controller, Get, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DeliveriesService } from './deliveries.service';
import { CreateDeliveryDto } from './dto/create-delivery.dto';
import { DeliveryResponseDto } from './dto/delivery-response.dto';

@ApiTags('deliveries')
@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Post()
  @ApiOperation({
    summary:
      'Create a delivery for an APPROVED transaction, atomically decrementing product stock',
  })
  @ApiResponse({ status: 201, type: DeliveryResponseDto })
  @ApiResponse({ status: 400, description: 'Transaction is not APPROVED or stock is insufficient' })
  @ApiResponse({ status: 404, description: 'Transaction or customer not found' })
  @ApiResponse({ status: 409, description: 'Delivery already exists for this transaction' })
  create(@Body() dto: CreateDeliveryDto): Promise<DeliveryResponseDto> {
    return this.deliveriesService.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single delivery by id' })
  @ApiParam({ name: 'id', description: 'Delivery UUID' })
  @ApiResponse({ status: 200, type: DeliveryResponseDto })
  @ApiResponse({ status: 404, description: 'Delivery not found' })
  findById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<DeliveryResponseDto> {
    return this.deliveriesService.findById(id);
  }
}
