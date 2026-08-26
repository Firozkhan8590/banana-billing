import { IsOptional, IsInt, IsString, IsNotEmpty, IsNumber, Min, IsIn } from 'class-validator';

export class CreatePurchaseInvoiceItemDto {
  @IsOptional()
  @IsInt()
  productId?: number;

  @IsString()
  @IsNotEmpty()
  itemName!: string;

  @IsNumber()
  @Min(0)
  totalQty!: number;

  @IsInt()
  @Min(0)
  units!: number;

  @IsIn([0, 0.5, 1, 1.5, 2, 2.5, 3])
  stemFactor!: number;

  @IsNumber()
  @Min(0)
  rate!: number;
}
