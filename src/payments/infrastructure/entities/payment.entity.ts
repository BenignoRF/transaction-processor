import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
  CreateDateColumn,
} from 'typeorm';
import { PaymentStatus } from '../../domain/enums/payment-status.enum';

@Entity('payments')
@Unique(['paymentId'])
export class PaymentEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'payment_id' })
  paymentId!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ name: 'merchant_id' })
  merchantId!: string;

  @Column({ type: 'numeric', precision: 18, scale: 2 })
  amount!: number;

  @Column({ length: 3 })
  currency!: string;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
  })
  status!: PaymentStatus;

  @Column({ name: 'error_message', nullable: true })
  errorMessage?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}