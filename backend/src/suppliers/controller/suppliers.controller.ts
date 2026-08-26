import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { SuppliersService } from '../service/suppliers.service';
import { CreateSupplierDto } from '../dto/create-supplier.dto';
import { UpdateSupplierDto } from '../dto/update-supplier.dto';
import { ListQueryDto } from '../../common/dto/list-query.dto';

@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Post()
  async create(@Body() dto: CreateSupplierDto) {
    return await this.suppliersService.createSupplier(dto);
  }

  // POST /suppliers/list  { "search": "vishnu", "page": 1, "limit": 10 }
  @Post('list')
  async findAll(@Body() query: ListQueryDto) {
    return await this.suppliersService.getAllSuppliers(query);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.suppliersService.getSupplierById(id);
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSupplierDto) {
    return await this.suppliersService.updateSupplier(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.suppliersService.deleteSupplier(id);
  }
}
