import { Module } from '@nestjs/common';
import { DashboardController } from './controller/dashboard.controller';
import { DashboardService } from './service/dashboard.service';
import { DashboardLibrary } from './library/dashboard.library';

import { SuppliersModule } from '../suppliers/suppliers.module';
import { ExpensesModule } from '../expenses/expenses.module';
import { SalesInvoicesModule } from '../sales-invoices/sales-invoices.module';
import { CustomersModule } from 'src/customer/customers.module';

@Module({
  imports: [CustomersModule, SuppliersModule, ExpensesModule, SalesInvoicesModule],
  controllers: [DashboardController],
  providers: [DashboardService, DashboardLibrary],
})
export class DashboardModule {}
