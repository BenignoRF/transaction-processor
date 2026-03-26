import { IsNotEmpty, IsNumber, IsPositive, IsString, Length } from 'class-validator';

export class CreatePaymentDto {
    @IsString()
    @IsNotEmpty()
    user_id!: string;

    @IsNumber()
    @IsPositive()
    amount!: number;

    @IsString()
    @Length(3, 3)
    currency!: string;

    @IsString()
    @IsNotEmpty()
    merchant_id!: string;

    @IsString()
    @IsNotEmpty()
    payment_id!: string;
}