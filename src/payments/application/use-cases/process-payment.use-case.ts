import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, QueryFailedError } from 'typeorm';

import { CreatePaymentDto } from '../dto/create-payment.dto';
import { AccountRepository } from '../../infrastructure/repositories/account.repository';
import { MerchantRepository } from '../../infrastructure/repositories/merchant.repository';
import { PaymentRepository } from '../../infrastructure/repositories/payment.repository';

import { PaymentStatus } from '../../domain/enums/payment-status.enum';
import { PaymentEntity } from '../../infrastructure/entities/payment.entity';
import { InsufficientBalanceException } from '../../domain/exceptions/insufficient-balance.exception';

@Injectable()
export class ProcessPaymentUseCase {
  constructor(
    private readonly dataSource: DataSource,
    private readonly accountRepository: AccountRepository,
    private readonly merchantRepository: MerchantRepository,
    private readonly paymentRepository: PaymentRepository,
  ) {}

  async execute(dto: CreatePaymentDto) {
    
    const existingPayment = await this.paymentRepository.findByPaymentId(
      dto.payment_id,
    );

    if (existingPayment) {

      if (
        Number(existingPayment.amount) !== Number(dto.amount) ||
        existingPayment.userId !== dto.user_id ||
        existingPayment.merchantId !== dto.merchant_id
      ) {
        throw new BadRequestException(
          'Idempotency conflict: request data does not match original payment',
        );
      }

      return {
        payment_id: existingPayment.paymentId,
        status: existingPayment.status,
        message: 'Idempotent replay: returning previous result',
      };
    }

    try {

      return await this.dataSource.transaction(async (manager) => {
        
        const account =
          await this.accountRepository.findByUserIdForUpdate(
            dto.user_id,
            manager,
          );

        if (!account) {
          throw new NotFoundException('User account not found');
        }

        const merchant =
          await this.merchantRepository.findByMerchantIdForUpdate(
            dto.merchant_id,
            manager,
          );

        if (!merchant) {
          throw new NotFoundException('Merchant not found');
        }

        if (
          account.currency !== dto.currency ||
          merchant.currency !== dto.currency
        ) {
          throw new BadRequestException('Currency mismatch');
        }

        if (Number(account.balance) < Number(dto.amount)) {
          const failedPayment = manager.create(PaymentEntity, {
            paymentId: dto.payment_id,
            userId: dto.user_id,
            merchantId: dto.merchant_id,
            amount: dto.amount,
            currency: dto.currency,
            status: PaymentStatus.FAILED,
            errorMessage: 'Insufficient balance',
          });

          await this.paymentRepository.saveWithManager(
            failedPayment,
            manager,
          );

          throw new InsufficientBalanceException();
        }

        account.balance =
          Number(account.balance) - Number(dto.amount);

        merchant.balance =
          Number(merchant.balance) + Number(dto.amount);

        await this.accountRepository.saveWithManager(
          account,
          manager,
        );

        await this.merchantRepository.saveWithManager(
          merchant,
          manager,
        );

        const payment = manager.create(PaymentEntity, {
          paymentId: dto.payment_id,
          userId: dto.user_id,
          merchantId: dto.merchant_id,
          amount: dto.amount,
          currency: dto.currency,
          status: PaymentStatus.SUCCESS,
        });

        await this.paymentRepository.saveWithManager(
          payment,
          manager,
        );

        return {
          payment_id: dto.payment_id,
          status: PaymentStatus.SUCCESS,
          message: 'Payment processed successfully',
        };
      });
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const err = error as any;

        if (err.code === '23505') {
          const existing =
            await this.paymentRepository.findByPaymentId(
              dto.payment_id,
            );

          return {
            payment_id: existing!.paymentId,
            status: existing!.status,
            message: 'Idempotent replay: returning previous result',
          };
        }
      }

      throw error;
    }
  }
}