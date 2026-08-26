import {
  IsInt,
  IsDateString,
  IsOptional,
  IsString,
  IsNumber,
  Min,
  IsArray,
  ArrayMinSize,
  ValidateNested,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreateSalesInvoiceItemDto } from './create-sales-invoice-item.dto';
export enum PaymentMode {
  CASH = 'cash',
  UPI = 'upi',
  BANK = 'bank',
}
export class CreateSalesInvoiceDto {
  @IsInt()
  customerId!: number;

  @IsDateString()
  invoiceDate!: string; // format: YYYY-MM-DD

  @IsOptional()
  @IsNumber()
  @Min(0)
  paidAmount?: number; // amount received at billing time, if any

  @IsOptional()
  @IsNumber()
  @Min(0)
  outstandingPayment?: number;

  @IsEnum(PaymentMode)
paymentMode!: PaymentMode;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreateSalesInvoiceItemDto)
  items!: CreateSalesInvoiceItemDto[];
}
