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
import { SalesInvoicesService } from '../service/sales-invoices.service';
import { CreateSalesInvoiceDto } from '../dto/create-sales-invoice.dto';
import { UpdateSalesInvoiceDto } from '../dto/update-sales-invoice.dto';
import { SalesInvoiceListQueryDto } from '../dto/sales-invoice-list-query.dto';

@Controller('sales-invoices')
export class SalesInvoicesController {
  constructor(private readonly salesInvoicesService: SalesInvoicesService) {}

  @Post()
  async create(@Body() dto: CreateSalesInvoiceDto) {
    return await this.salesInvoicesService.createInvoice(dto);
  }

  // POST /sales-invoices/list  { "customerId": 3, "dateFrom": "2026-07-01", "dateTo": "2026-07-19" }
  @Post('list')
  async findAll(@Body() query: SalesInvoiceListQueryDto) {
    return await this.salesInvoicesService.getAllInvoices(query);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.salesInvoicesService.getInvoiceById(id);
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSalesInvoiceDto) {
    return await this.salesInvoicesService.updateInvoice(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.salesInvoicesService.deleteInvoice(id);
  }

  //  @Get(':id/print')
  // async printInvoice(
  //   @Param('id', ParseIntPipe) id: number,
  // ) {
  //   return this.salesInvoicesService.printInvoice(id);
  // }
}
