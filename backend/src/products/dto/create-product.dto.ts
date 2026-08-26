import { IsString, IsNotEmpty, IsOptional, IsNumber, Min } from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional()
  @IsString()
  unit?: string; // e.g. kg, dozen, bunch - defaults to 'kg' in the DB

  @IsOptional()
  @IsNumber()
  @Min(0)
  defaultRate?: number;
}
