import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { SalesInvoicesModel } from '../model/sales-invoices.model';
import { CreateSalesInvoiceDto } from '../dto/create-sales-invoice.dto';
import { UpdateSalesInvoiceDto } from '../dto/update-sales-invoice.dto';
import { SalesInvoiceListQueryDto } from '../dto/sales-invoice-list-query.dto';
import { CustomersLibrary } from 'src/customer/library/customers.library';
import { after } from 'node:test';


@Injectable()
export class SalesInvoicesLibrary {
  constructor(
    private readonly salesInvoicesModel: SalesInvoicesModel,
    private readonly customersLibrary: CustomersLibrary,
  ) {}

  // ---------- Shared, pure calculation helpers ----------
  // Used by BOTH create and update, so there's exactly one place the
  // stem-deduction formula and item validation live.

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

  // ---------- Create ----------

  async createInvoice(dto: CreateSalesInvoiceDto) {
    const customer = await this.customersLibrary.getCustomerById(dto.customerId);

    this.validateItems(dto.items);
    const totalAmount = this.calculateTotalAmount(dto.items);

    const paidAmount = dto.paidAmount ?? 0;
    const outstandingPayment = dto.outstandingPayment ?? 0;
    const previousOutstanding = Number(customer.outstandingBalance ?? 0);

    if (paidAmount > totalAmount) {
      throw new BadRequestException(
        `Paid amount (${paidAmount}) cannot exceed the invoice total (${totalAmount})`,
      );
    }

    if (outstandingPayment > previousOutstanding) {
      throw new BadRequestException(
        `Outstanding payment (${outstandingPayment}) cannot exceed the customer's ` +
          `outstanding balance (${previousOutstanding})`,
      );
    }

    if ((paidAmount > 0 || outstandingPayment > 0) && !dto.paymentMode) {
      throw new BadRequestException(
        'paymentMethod is required when paidAmount or outstandingPayment is provided',
      );
    }

    const invoicePending = totalAmount - paidAmount;
    const remainingOutstanding = previousOutstanding - outstandingPayment;
    const newCustomerOutstanding = remainingOutstanding + invoicePending;

    const invoiceNo = await this.generateInvoiceNo(dto.invoiceDate);

    return this.salesInvoicesModel.insertInvoiceWithItems(
      invoiceNo,
      dto,
      totalAmount,
      paidAmount,
      outstandingPayment,
      newCustomerOutstanding,
    );
  }

  // ---------- Update ----------

  async updateInvoice(id: number, dto: UpdateSalesInvoiceDto) {
    const invoice = await this.getInvoiceById(id);
    const customer = await this.customersLibrary.getCustomerById(invoice.customerId);

    // STEP 1 - recalculate totalAmount FIRST if items changed. Otherwise
    // keep the existing stored value.
    let totalAmount = Number(invoice.totalAmount);
    if (dto.items) {
      this.validateItems(dto.items);
      totalAmount = this.calculateTotalAmount(dto.items);
    }

    // STEP 2 - reverse THIS invoice's previous effect on outstanding,
    // using the OLD stored values (captured before any overwrite).
    // No separate "delta" column needed - it's fully derivable from
    // paid_amount, outstanding_payment, and total_amount as they were.
    const oldTotalAmount = Number(invoice.totalAmount);
    const oldPaidAmount = Number(invoice.paidAmount);
    const oldOutstandingPayment = Number(invoice.outstandingPayment);
    const oldPending = oldTotalAmount - oldPaidAmount;
    const oldEffect = oldPending - oldOutstandingPayment; // what this invoice added (or removed) last time

    const currentOutstanding = Number(customer.outstandingBalance);
    const afterReversal = currentOutstanding - oldEffect;

    // STEP 3 - determine the new values being applied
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
        `Outstanding payment (${newOutstandingPayment}) cannot exceed the customer's ` +
          `available outstanding balance (${afterReversal})`,
      );
    }

    if (
      (newPaidAmount > 0 || newOutstandingPayment > 0) &&
      !dto.paymentMethod &&
      !invoice.paymentMode
    ) {
      throw new BadRequestException(
        'paymentMethod is required when paidAmount or outstandingPayment is provided',
      );
    }

    // STEP 4 - reapply, exactly like a fresh create would
    const newPending = totalAmount - newPaidAmount;
    const newCustomerOutstanding = Math.max(afterReversal - newOutstandingPayment + newPending, 0);

    // STEP 5 - only send header fields that actually changed
    const headerData: Record<string, any> = {
      paidAmount: newPaidAmount,
      outstandingPayment: newOutstandingPayment,
      pendingAmount: newPending
    };
    if (dto.items) headerData.totalAmount = totalAmount;
    if (dto.paymentMethod !== undefined) headerData.paymentMethod = dto.paymentMethod;
    if (dto.notes !== undefined) headerData.notes = dto.notes;

    return this.salesInvoicesModel.updateInvoiceWithItemsAndOutstanding(
      id,
      headerData,
      dto.items,
      invoice.customerId,
      newCustomerOutstanding,
    );
  }

  // ---------- Everything else unchanged ----------

  getAllInvoices(query: SalesInvoiceListQueryDto) {
    return this.salesInvoicesModel.findAllInvoices(query);
  }

  async getInvoiceById(id: number) {
    const invoice = await this.salesInvoicesModel.findInvoiceById(id);
    if (!invoice) {
      throw new NotFoundException(`Invoice ${id} not found`);
    }
    const previousOutstanding =
          Number(invoice.customer.outstandingBalance) -
          (Number(invoice.pendingAmount) - Number(invoice.outstandingPayment));
    
    return {
    ...invoice,
    previousOutstanding,
    displayPendingAmount: 0,
  };
  }

  async deleteInvoice(id: number) {
    await this.getInvoiceById(id);
    await this.salesInvoicesModel.deleteInvoiceById(id);
    return { deleted: true };
  }

  private async generateInvoiceNo(invoiceDate: string): Promise<string> {
    const maxSeq = await this.salesInvoicesModel.getMaxSequenceForDate(invoiceDate);
    const sequence = String(maxSeq + 1).padStart(4, '0');
    const datePart = invoiceDate.replace(/-/g, '');
    return `SI-${datePart}-${sequence}`;
  }

  getTodayTotalPending() {
    return this.salesInvoicesModel.getTodayTotalPending();
  }

  getOverallTotalPending() {
    return this.salesInvoicesModel.getOverallTotalPending();
  }

  getTopPendingCustomers(limit: number) {
    return this.salesInvoicesModel.getTopPendingCustomers(limit);
  }
}