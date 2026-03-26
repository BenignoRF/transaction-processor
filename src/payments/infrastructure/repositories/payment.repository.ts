import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { PaymentEntity } from '../entities/payment.entity';

@Injectable()
export class PaymentRepository {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly repository: Repository<PaymentEntity>,
  ) {}

  async findByPaymentId(paymentId: string): Promise<PaymentEntity | null> {
    return this.repository.findOne({ where: { paymentId } });
  }

  async saveWithManager(
    payment: PaymentEntity,
    manager: EntityManager,
  ): Promise<PaymentEntity> {
    return manager.save(PaymentEntity, payment);
  }
}