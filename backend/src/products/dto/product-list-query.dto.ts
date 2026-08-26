import { IsOptional, IsString } from 'class-validator';
import { ListQueryDto } from '../../common/dto/list-query.dto';

// Extends the shared search/page/sort params with a product-only filter:
//   GET /products?search=nendran&unit=kg&page=1
export class ProductListQueryDto extends ListQueryDto {
  @IsOptional()
  @IsString()
  unit?: string;
}
