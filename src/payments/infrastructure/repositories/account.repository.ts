import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, EntityManager } from 'typeorm';
import { AccountEntity } from '../entities/account.entity';

@Injectable()
export class AccountRepository {
  constructor(
    @InjectRepository(AccountEntity)
    private readonly repository: Repository<AccountEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async findByUserId(userId: string): Promise<AccountEntity | null> {
    return this.repository.findOne({ where: { userId } });
  }

  async findByUserIdForUpdate(
    userId: string,
    manager: EntityManager,
  ): Promise<AccountEntity | null> {
    return manager.findOne(AccountEntity, {
      where: { userId },
      lock: { mode: 'pessimistic_write' },
    });
  }

  async saveWithManager(
    account: AccountEntity,
    manager: EntityManager,
  ): Promise<AccountEntity> {
    return manager.save(AccountEntity, account);
  }
}