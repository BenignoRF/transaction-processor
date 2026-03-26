import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

@Entity('merchants')
@Unique(['merchantId'])
export class MerchantEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'merchant_id' })
  merchantId!: string;

  @Column({ type: 'numeric', precision: 18, scale: 2, default: 0 })
  balance!: number;

  @Column({ length: 3 })
  currency!: string;
}