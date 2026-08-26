import { Injectable } from '@nestjs/common';

import { SalesInvoicesLibrary } from '../../sales-invoices/library/sales-invoices.library';
import { SalesInvoiceListQueryDto } from '../../sales-invoices/dto/sales-invoice-list-query.dto';
import { CustomersLibrary } from 'src/customer/library/customers.library';

@Injectable()
export class CustomerLedgerLibrary {
  constructor(
    private readonly customersLibrary: CustomersLibrary,
    private readonly salesInvoicesLibrary: SalesInvoicesLibrary,
  ) {}

  async getLedger(customerId: number) {
    // Confirms the customer exists (throws 404 otherwise) and gives us the name
    const customer = await this.customersLibrary.getCustomerById(customerId);

    // Payment info (paidAmount, paymentMethod) already lives directly on
    // each invoice - no separate payments table to join here.
    const invoiceQuery: SalesInvoiceListQueryDto = {
      customerId,
      page: 1,
      limit: 1000, // ledger view shows the full history, not paginated
      sortOrder: 'ASC',
    };
    const invoicesResult = await this.salesInvoicesLibrary.getAllInvoices(invoiceQuery);
    const invoices = invoicesResult.data;

   const totalBilled = invoices.reduce(
      (sum, inv) => sum + Number(inv.totalAmount),
      0,
    );

    const totalPaid = invoices.reduce(
      (sum, inv) =>
        sum +
        Number(inv.paidAmount) +
        Number(inv.outstandingPayment ?? 0),
      0,
    );

    const totalDue = invoices.reduce(
      (sum, inv) =>
        sum +
        Number(inv.pendingAmount),
      0,
    );

    const outstandingBalance = Number(customer.outstandingBalance);

    return {
      customer: {
        id: customer.id,
        name: customer.name,
        phoneNumber: customer.phoneNumber,
        email: customer.email,
      },
      invoices: invoices.map((inv) => ({
        id: inv.id,
        invoiceNo: inv.invoiceNo,
        invoiceDate: inv.invoiceDate,
        totalAmount: inv.totalAmount,
        paidAmount: inv.paidAmount,
        paymentMethod: (inv as any).paymentMode ?? null,
        pendingAmount: inv.pendingAmount,
        outstandingPayment: inv.outstandingPayment
      })),
      totalBilled,
      totalPaid,
      totalDue, // this is the "Customer Due" number from the dashboard reference
      outstandingBalance, // this is the "Customer Outstanding" number from the dashboard reference
    };
  }
}

