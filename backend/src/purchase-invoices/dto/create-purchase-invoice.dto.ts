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
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CreatePurchaseInvoiceItemDto } from './create-purchase-invoice-item.dto';

export class CreatePurchaseInvoiceDto {
  @IsInt()
  supplierId!: number;

  @IsDateString()
  invoiceDate!: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  paidAmount?: number; // amount paid to the supplier at the time of purchase, if any

  @IsOptional()
  @IsNumber()
  @Min(0)
  outstandingPayment?: number;

  @IsOptional()
  @IsIn(['Cash', 'UPI', 'Bank'])
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CreatePurchaseInvoiceItemDto)
  items!: CreatePurchaseInvoiceItemDto[];
}
