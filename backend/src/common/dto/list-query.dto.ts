import { IsOptional, IsString, IsIn, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';

// Reusable query params for any "list with filters" endpoint:
//   GET /customers?search=ravi&page=1&limit=10&sortBy=name&sortOrder=ASC
export class ListQueryDto {
  @IsOptional()
  @IsString()
  search?: string; // free-text search - each module decides which columns it searches

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 10;

  @IsOptional()
  @IsString()
  sortBy?: string; // validated against a whitelist inside each module's model

  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC' = 'DESC';
}

// Standard shape every list endpoint returns
export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
