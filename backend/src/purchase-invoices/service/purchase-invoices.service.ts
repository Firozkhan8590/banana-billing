import { Injectable } from '@nestjs/common';
import { PurchaseInvoicesLibrary } from '../library/purchase-invoices.library';
import { CreatePurchaseInvoiceDto } from '../dto/create-purchase-invoice.dto';
import { UpdatePurchaseInvoiceDto } from '../dto/update-purchase-invoice.dto';
import { PurchaseInvoiceListQueryDto } from '../dto/purchase-invoice-list-query.dto';

@Injectable()
export class PurchaseInvoicesService {
  constructor(private readonly purchaseInvoicesLibrary: PurchaseInvoicesLibrary) {}

  async createInvoice(dto: CreatePurchaseInvoiceDto) {
    return await this.purchaseInvoicesLibrary.createInvoice(dto);
  }

  async getAllInvoices(query: PurchaseInvoiceListQueryDto) {
    return await this.purchaseInvoicesLibrary.getAllInvoices(query);
  }

  async getInvoiceById(id: number) {
    return await this.purchaseInvoicesLibrary.getInvoiceById(id);
  }

  async updateInvoice(id: number, dto: UpdatePurchaseInvoiceDto) {
    return await this.purchaseInvoicesLibrary.updateInvoice(id, dto);
  }

  async deleteInvoice(id: number) {
    return await this.purchaseInvoicesLibrary.deleteInvoice(id);
  }
}
