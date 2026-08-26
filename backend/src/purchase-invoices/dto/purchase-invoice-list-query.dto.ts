import { IsOptional, IsInt, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ListQueryDto } from '../../common/dto/list-query.dto';

// POST /purchase-invoices/list  { "supplierId": 2, "dateFrom": "2026-07-01", "dateTo": "2026-07-19" }
export class PurchaseInvoiceListQueryDto extends ListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  supplierId?: number;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;
}
