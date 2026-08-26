import { Injectable } from '@nestjs/common';

import { SuppliersLibrary } from '../../suppliers/library/suppliers.library';
import { ExpensesLibrary } from '../../expenses/library/expenses.library';
import { SalesInvoicesLibrary } from '../../sales-invoices/library/sales-invoices.library';
import { CustomersLibrary } from 'src/customer/library/customers.library';

// Thresholds for the "high pending" alert severity - a business rule,
// so it lives here rather than being hardcoded as colors in the frontend.
// Adjust these two numbers to change what counts as high/medium/low.
const HIGH_PENDING_THRESHOLD = 20000;
const MEDIUM_PENDING_THRESHOLD = 10000;

type PendingSeverity = 'high' | 'medium' | 'low';

function getPendingSeverity(amount: number): PendingSeverity {
  if (amount > HIGH_PENDING_THRESHOLD) return 'high';
  if (amount >= MEDIUM_PENDING_THRESHOLD) return 'medium';
  return 'low';
}

@Injectable()
export class DashboardLibrary {
  constructor(
    private readonly customersLibrary: CustomersLibrary,
    private readonly suppliersLibrary: SuppliersLibrary,
    private readonly expensesLibrary: ExpensesLibrary,
    private readonly salesInvoicesLibrary: SalesInvoicesLibrary,
  ) {}

  // MVP dashboard - the 4 numbers from the original spec, plus a
  // "who owes the most" alert list.
  // Every one of these reuses a method that already existed in another
  // module's library - this module has no database access of its own.
  async getSummary() {
    const [totalCustomers, totalSuppliers, todayExpense, todayPendingAmount, topPendingCustomers] =
      await Promise.all([
        this.customersLibrary.getTotalCustomerCount(),
        this.suppliersLibrary.getTotalSupplierCount(),
        this.expensesLibrary.getTodayTotalExpense(),
        this.salesInvoicesLibrary.getTodayTotalPending(),
        this.salesInvoicesLibrary.getTopPendingCustomers(5), // top 5, highest due first
      ]);

    return {
      totalCustomers,
      totalSuppliers,
      todayExpense,
      todayPendingAmount,
      alerts: {
        highPendingCustomers: topPendingCustomers.map((c) => ({
          ...c,
          severity: getPendingSeverity(c.outstandingBalance),
        })),
      },
    };
  }

  // Standalone version with a configurable limit, for a "view all" page
  async getTopPendingCustomers(limit: number) {
    const customers = await this.salesInvoicesLibrary.getTopPendingCustomers(limit);
    return customers.map((c) => ({
      ...c,
    outstandingBalance: Number(c.outstandingBalance),
    severity: getPendingSeverity(Number(c.outstandingBalance)),
    }));
  }
}
