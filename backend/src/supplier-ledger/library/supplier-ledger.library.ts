import { Injectable } from '@nestjs/common';
import { SuppliersLibrary } from '../../suppliers/library/suppliers.library';
import { PurchaseInvoicesLibrary } from '../../purchase-invoices/library/purchase-invoices.library';
import { PurchaseInvoiceListQueryDto } from '../../purchase-invoices/dto/purchase-invoice-list-query.dto';

@Injectable()
export class SupplierLedgerLibrary {
  constructor(
    private readonly suppliersLibrary: SuppliersLibrary,
    private readonly purchaseInvoicesLibrary: PurchaseInvoicesLibrary,
  ) { }

  async getLedger(supplierId: number) {
    // Confirms the supplier exists (throws 404 otherwise) and gives us the name
    const supplierResult = await this.suppliersLibrary.getSupplierById(supplierId);

    const supplier = supplierResult.data;

    // Payment info (paidAmount, paymentMethod) already lives directly on
    // each invoice - no separate payments table to join here.
    const invoiceQuery: PurchaseInvoiceListQueryDto = {
      supplierId,
      page: 1,
      limit: 1000, // ledger view shows the full history, not paginated
      sortOrder: 'ASC',
    };
    const invoicesResult = await this.purchaseInvoicesLibrary.getAllInvoices(invoiceQuery);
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
      (sum, inv) => sum + Number(inv.pendingAmount),
      0,
    );
    console.log(totalDue,'dueeee')

    const outstandingBalance = Number(supplier.outstandingBalance);

    return {
      supplier: {
        id: supplier.id,
        name: supplier.name,
        phoneNumber: supplier.phoneNumber,
        email: supplier.email,
      },

      invoices: invoices.map((inv) => ({
        id: inv.id,
        invoiceNo: inv.invoiceNo,
        invoiceDate: inv.invoiceDate,
        totalAmount: inv.totalAmount,
        paidAmount: inv.paidAmount,
        paymentMethod: (inv as any).paymentMethod ?? null,
        pendingAmount: inv.pendingAmount,
        outstandingPayment: inv.outstandingPayment,
      })),

      totalBilled,
      totalPaid,
      totalDue,
      outstandingBalance,
    };
  }
}
