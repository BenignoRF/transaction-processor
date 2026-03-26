import { Injectable } from '@nestjs/common';
import { AccountEntity } from '../../infrastructure/entities/account.entity';
import { InsufficientBalanceException } from '../exceptions/insufficient-balance.exception';

@Injectable()
export class PaymentDomainService {
  validateSufficientBalance(account: AccountEntity, amount: number) {
    if (Number(account.balance) < Number(amount)) {
      throw new InsufficientBalanceException();
    }
  }
}