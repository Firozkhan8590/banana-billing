import { IsOptional, IsInt, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ListQueryDto } from '../../common/dto/list-query.dto';

// POST /sales-invoices/list  { "customerId": 3, "dateFrom": "2026-07-01", "dateTo": "2026-07-19" }
export class SalesInvoiceListQueryDto extends ListQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  customerId?: number;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;
}
