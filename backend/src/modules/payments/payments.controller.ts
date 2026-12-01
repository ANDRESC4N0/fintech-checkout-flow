import {
  BadGatewayException,
  BadRequestException,
  Body,
  Controller,
  NotFoundException,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ProcessPaymentUseCase } from '../../domain/use-cases/process-payment.use-case';
import { ProcessPaymentDto } from './dto/process-payment.dto';
import { PaymentResultDto } from './dto/payment-result.dto';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly processPaymentUseCase: ProcessPaymentUseCase) {}

  @Post()
  @ApiOperation({
    summary:
      'Process a card payment: tokenize, charge, and create the delivery if approved',
  })
  @ApiResponse({ status: 201, type: PaymentResultDto })
  @ApiResponse({ status: 400, description: 'Insufficient stock' })
  @ApiResponse({ status: 404, description: 'Customer or product not found' })
  @ApiResponse({ status: 502, description: 'Payment gateway error' })
  async create(@Body() dto: ProcessPaymentDto): Promise<PaymentResultDto> {
    const result = await this.processPaymentUseCase.execute({
      customerId: dto.customerId,
      productId: dto.productId,
      quantity: dto.quantity,
      cardToken: dto.cardToken,
      cardLastFour: dto.cardLastFour,
      cardBrand: dto.cardBrand,
    });

    if (result.isSuccess) {
      return result.getValue();
    }

    const error = result.getError();
    switch (error.type) {
      case 'CUSTOMER_NOT_FOUND':
        throw new NotFoundException('Customer not found');
      case 'PRODUCT_NOT_FOUND':
        throw new NotFoundException('Product not found');
      case 'INSUFFICIENT_STOCK':
        throw new BadRequestException(
          'Insufficient stock for the requested quantity',
        );
      case 'GATEWAY_ERROR':
        throw new BadGatewayException(error.message);
    }
  }
}
