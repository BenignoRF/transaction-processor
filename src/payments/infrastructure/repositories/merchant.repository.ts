import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { MerchantEntity } from '../entities/merchant.entity';

@Injectable()
export class MerchantRepository {
  constructor(
    @InjectRepository(MerchantEntity)
    private readonly repository: Repository<MerchantEntity>,
  ) {}

  async findByMerchantIdForUpdate(
    merchantId: string,
    manager: EntityManager,
  ): Promise<MerchantEntity | null> {
    return manager.findOne(MerchantEntity, {
      where: { merchantId },
      lock: { mode: 'pessimistic_write' },
    });
  }

  async saveWithManager(
    merchant: MerchantEntity,
    manager: EntityManager,
  ): Promise<MerchantEntity> {
    return manager.save(MerchantEntity, merchant);
  }
}