import { Body, Controller, Post } from '@nestjs/common';
import { CreatePaymentDto } from '../../application/dto/create-payment.dto';
import { ProcessPaymentUseCase } from '../../application/use-cases/process-payment.use-case';

@Controller('payment')
export class PaymentController {
  constructor(
    private readonly processPaymentUseCase: ProcessPaymentUseCase,
  ) {}

  @Post()
  async create(@Body() body: CreatePaymentDto) {
    return this.processPaymentUseCase.execute(body);
  }
}