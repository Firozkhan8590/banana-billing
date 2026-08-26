import { Injectable } from '@nestjs/common';
import { SalesInvoicesLibrary } from '../library/sales-invoices.library';
import { CreateSalesInvoiceDto } from '../dto/create-sales-invoice.dto';
import { UpdateSalesInvoiceDto } from '../dto/update-sales-invoice.dto';
import { SalesInvoiceListQueryDto } from '../dto/sales-invoice-list-query.dto';

@Injectable()
export class SalesInvoicesService {
  constructor(private readonly salesInvoicesLibrary: SalesInvoicesLibrary) {}

  createInvoice(dto: CreateSalesInvoiceDto) {
    return this.salesInvoicesLibrary.createInvoice(dto);
  }

  getAllInvoices(query: SalesInvoiceListQueryDto) {
    return this.salesInvoicesLibrary.getAllInvoices(query);
  }

  getInvoiceById(id: number) {
    return this.salesInvoicesLibrary.getInvoiceById(id);
  }

  updateInvoice(id: number, dto: UpdateSalesInvoiceDto) {
    return this.salesInvoicesLibrary.updateInvoice(id, dto);
  }

  deleteInvoice(id: number) {
    return this.salesInvoicesLibrary.deleteInvoice(id);
  }

  // async printInvoice(id: number) {
  //   return this.salesInvoicesLibrary.printInvoice(id);
  // }
}
