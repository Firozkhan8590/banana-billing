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
import { PurchaseInvoicesService } from '../service/purchase-invoices.service';
import { CreatePurchaseInvoiceDto } from '../dto/create-purchase-invoice.dto';
import { UpdatePurchaseInvoiceDto } from '../dto/update-purchase-invoice.dto';
import { PurchaseInvoiceListQueryDto } from '../dto/purchase-invoice-list-query.dto';

@Controller('purchase-invoices')
export class PurchaseInvoicesController {
  constructor(private readonly purchaseInvoicesService: PurchaseInvoicesService) {}

  @Post()
  async create(@Body() dto: CreatePurchaseInvoiceDto) {
    return await this.purchaseInvoicesService.createInvoice(dto);
  }

  @Post('list')
  async findAll(@Body() query: PurchaseInvoiceListQueryDto) {
    return await this.purchaseInvoicesService.getAllInvoices(query);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.purchaseInvoicesService.getInvoiceById(id);
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePurchaseInvoiceDto) {
    return await this.purchaseInvoicesService.updateInvoice(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.purchaseInvoicesService.deleteInvoice(id);
  }
}
