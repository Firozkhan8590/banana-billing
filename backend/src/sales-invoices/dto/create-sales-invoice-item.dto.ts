import { IsOptional, IsInt, IsString, IsNotEmpty, IsNumber, Min, IsIn, IsEnum } from 'class-validator';
import { PaymentMode } from '../enums/payment-mode.enum';

export class CreateSalesInvoiceItemDto {
  @IsOptional()
  @IsInt()
  productId?: number;

  @IsString()
  @IsNotEmpty()
  itemName!: string;

  @IsNumber()
  @Min(0)
  totalQty!: number; // gross weight in kg, as weighed

  @IsInt()
  @Min(0)
  units!: number; // number of stems/bunches

  @IsIn([0, 0.5, 1, 1.5, 2, 2.5, 3])
  stemFactor!: number; // dropdown value - deduction weight per stem

  @IsNumber()
  @Min(0)
  rate!: number; // price per net kg
}
