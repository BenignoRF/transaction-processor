import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentController } from './infrastructure/controllers/payment.controller';
import { ProcessPaymentUseCase } from './application/use-cases/process-payment.use-case';
import { AccountEntity } from './infrastructure/entities/account.entity';
import { MerchantEntity } from './infrastructure/entities/merchant.entity';
import { PaymentEntity } from './infrastructure/entities/payment.entity';
import { AccountRepository } from './infrastructure/repositories/account.repository';
import { MerchantRepository } from './infrastructure/repositories/merchant.repository';
import { PaymentRepository } from './infrastructure/repositories/payment.repository';
import { PaymentDomainService } from './domain/services/payment-domain.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AccountEntity,
      MerchantEntity,
      PaymentEntity
    ])
  ],
  controllers: [PaymentController],
  providers: [
    ProcessPaymentUseCase,
    AccountRepository,
    MerchantRepository,
    PaymentRepository,
    PaymentDomainService,
  ]
})
export class PaymentsModule {}