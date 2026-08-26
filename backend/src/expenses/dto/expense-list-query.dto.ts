import { IsOptional, IsDateString, IsString } from 'class-validator';
import { ListQueryDto } from '../../common/dto/list-query.dto';

// POST /expenses/list  { "search": "diesel", "category": "Transport", "dateFrom": "2026-07-01", "dateTo": "2026-07-19" }
export class ExpenseListQueryDto extends ListQueryDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsDateString()
  dateFrom?: string;

  @IsOptional()
  @IsDateString()
  dateTo?: string;
}
