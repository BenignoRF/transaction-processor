import { Column, Entity, PrimaryGeneratedColumn, Unique } from "typeorm";

@Entity('accounts')
@Unique(['userId'])
export class AccountEntity{
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ name: 'user_id' })
    userId!: string;

    @Column({ type: 'numeric', precision: 18, scale: 2})
    balance!: number;

    @Column({length: 3})
    currency!: string;
}