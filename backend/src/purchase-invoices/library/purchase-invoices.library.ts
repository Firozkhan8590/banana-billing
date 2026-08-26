import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PurchaseInvoicesModel } from '../model/purchase-invoices.model';
import { CreatePurchaseInvoiceDto } from '../dto/create-purchase-invoice.dto';
import { UpdatePurchaseInvoiceDto } from '../dto/update-purchase-invoice.dto';
import { PurchaseInvoiceListQueryDto } from '../dto/purchase-invoice-list-query.dto';
import { SuppliersLibrary } from '../../suppliers/library/suppliers.library';

@Injectable()
export class PurchaseInvoicesLibrary {
  constructor(
    private readonly purchaseInvoicesModel: PurchaseInvoicesModel,
    private readonly suppliersLibrary: SuppliersLibrary,
  ) {}

  // ---------- Shared, pure calculation helpers ----------
  // Identical formulas to Sales Invoice - stem deduction and totalling
  // don't differ between selling and buying.

  private validateItems(
    items: { itemName: string; totalQty: number; units: number; stemFactor: number }[],
  ) {
    for (const item of items) {
      const deduction = item.units * item.stemFactor;
      if (deduction > item.totalQty) {
        throw new BadRequestException(
          `Item "${item.itemName}": stem deduction (${deduction}kg) cannot exceed total quantity (${item.totalQty}kg)`,
        );
      }
    }
  }

  private calculateTotalAmount(
    items: { totalQty: number; units: number; stemFactor: number; rate: number }[],
  ): number {
    return items.reduce((sum, item) => {
      const netQty = item.totalQty - item.units * item.stemFactor;
      return sum + netQty * item.rate;
    }, 0);
  }

  // ---------- Create (unchanged from what's already working) ----------

  async createInvoice(dto: CreatePurchaseInvoiceDto) {
    const { data: supplier } = await this.suppliersLibrary.getSupplierById(dto.supplierId);
    this.validateItems(dto.items);
    const totalAmount = this.calculateTotalAmount(dto.items);

    const paidAmount = dto.paidAmount ?? 0;
    const outstandingPayment = dto.outstandingPayment ?? 0;
    const previousOutstanding = Number(supplier.outstandingBalance ?? 0);

    if (paidAmount > totalAmount) {
      throw new BadRequestException(
        `Paid amount (${paidAmount}) cannot exceed the invoice total (${totalAmount})`,
      );
    }

    if (outstandingPayment > previousOutstanding) {
      throw new BadRequestException(
        `Outstanding payment (${outstandingPayment}) cannot exceed the supplier's ` +
          `outstanding balance (${previousOutstanding})`,
      );
    }

    if ((paidAmount > 0 || outstandingPayment > 0) && !dto.paymentMethod) {
      throw new BadRequestException(
        'paymentMethod is required when paidAmount or outstandingPayment is provided',
      );
    }

    const invoicePending = totalAmount - paidAmount;
    const remainingOutstanding = previousOutstanding - outstandingPayment;
    const newSupplierOutstanding = remainingOutstanding + invoicePending;

    const invoiceNo = await this.generateInvoiceNo(dto.invoiceDate);

    return this.purchaseInvoicesModel.insertInvoiceWithItems(
      invoiceNo,
      dto,
      totalAmount,
      paidAmount,
      outstandingPayment,
      newSupplierOutstanding,
    );
  }

  // ---------- Update - the new part ----------

  async updateInvoice(id: number, dto: UpdatePurchaseInvoiceDto) {
    const invoice = await this.getInvoiceById(id);
    const { data: supplier } = await this.suppliersLibrary.getSupplierById(invoice.supplierId);

    // STEP 1 - recalculate totalAmount FIRST if items changed
    let totalAmount = Number(invoice.totalAmount);
    if (dto.items) {
      this.validateItems(dto.items);
      totalAmount = this.calculateTotalAmount(dto.items);
    }

    // STEP 2 - reverse THIS invoice's previous effect, derived from its
    // own stored values (no separate delta column needed)
    const oldTotalAmount = Number(invoice.totalAmount);
    const oldPaidAmount = Number(invoice.paidAmount);
    const oldOutstandingPayment = Number(invoice.outstandingPayment);
    const oldPending = oldTotalAmount - oldPaidAmount;
    const oldEffect = oldPending - oldOutstandingPayment;

    const currentOutstanding = Number(supplier.outstandingBalance);
    const afterReversal = currentOutstanding - oldEffect;

    // STEP 3 - new values being applied
    const newPaidAmount = dto.paidAmount !== undefined ? dto.paidAmount : oldPaidAmount;
    const newOutstandingPayment =
      dto.outstandingPayment !== undefined ? dto.outstandingPayment : oldOutstandingPayment;

    if (newPaidAmount < 0 || newOutstandingPayment < 0) {
      throw new BadRequestException('paidAmount and outstandingPayment cannot be negative');
    }

    if (newPaidAmount > totalAmount) {
      throw new BadRequestException(
        `Paid amount (${newPaidAmount}) cannot exceed the invoice total (${totalAmount})`,
      );
    }

    if (newOutstandingPayment > afterReversal) {
      throw new BadRequestException(
        `Outstanding payment (${newOutstandingPayment}) cannot exceed the supplier's ` +
          `available outstanding balance (${afterReversal})`,
      );
    }

    if (
      (newPaidAmount > 0 || newOutstandingPayment > 0) &&
      !dto.paymentMethod &&
      !invoice.paymentMethod
    ) {
      throw new BadRequestException(
        'paymentMethod is required when paidAmount or outstandingPayment is provided',
      );
    }

    // STEP 4 - reapply, same formula as create
    const newPending = totalAmount - newPaidAmount;
    const newSupplierOutstanding = Math.max(afterReversal - newOutstandingPayment + newPending, 0);

    // STEP 5 - only send header fields that actually changed
    const headerData: Record<string, any> = {
      paidAmount: newPaidAmount,
      outstandingPayment: newOutstandingPayment,
    };
    if (dto.items) headerData.totalAmount = totalAmount;
    if (dto.paymentMethod !== undefined) headerData.paymentMethod = dto.paymentMethod;
    if (dto.notes !== undefined) headerData.notes = dto.notes;

    return this.purchaseInvoicesModel.updateInvoiceWithItemsAndOutstanding(
      id,
      headerData,
      dto.items,
      invoice.supplierId,
      newSupplierOutstanding,
    );
  }

  // ---------- Everything else unchanged ----------

  getAllInvoices(query: PurchaseInvoiceListQueryDto) {
    return this.purchaseInvoicesModel.findAllInvoices(query);
  }

 async getInvoiceById(id: number) {
    const invoice = await this.purchaseInvoicesModel.findInvoiceById(id);

    if (!invoice) {
      throw new NotFoundException(`Purchase invoice ${id} not found`);
    }

    const previousOutstanding =
      Number(invoice.supplier.outstandingBalance) -
      (Number(invoice.pendingAmount) - Number(invoice.outstandingPayment));

    return {
      ...invoice,
      previousOutstanding,
      displayPendingAmount: 0,
    };
  }

  async deleteInvoice(id: number) {
    await this.getInvoiceById(id);
    await this.purchaseInvoicesModel.deleteInvoiceById(id);
    return { deleted: true };
  }

  private async generateInvoiceNo(invoiceDate: string): Promise<string> {
    const maxSeq = await this.purchaseInvoicesModel.getMaxSequenceForDate(invoiceDate);
    const sequence = String(maxSeq + 1).padStart(4, '0');
    const datePart = invoiceDate.replace(/-/g, '');
    return `PUR-${datePart}-${sequence}`;
  }

  getTodayTotalPurchase() {
    return this.purchaseInvoicesModel.getTodayTotalPurchase();
  }

  getOverallTotalPending() {
    return this.purchaseInvoicesModel.getOverallTotalPending();
  }
}