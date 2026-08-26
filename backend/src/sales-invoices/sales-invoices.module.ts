import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SalesInvoice } from './entities/sales-invoice.entity';
import { SalesInvoiceItem } from './entities/sales-invoice-item.entity';
import { SalesInvoicesController } from './controller/sales-invoices.controller';
import { SalesInvoicesService } from './service/sales-invoices.service';
import { SalesInvoicesLibrary } from './library/sales-invoices.library';
import { SalesInvoicesModel } from './model/sales-invoices.model';
import { CustomersModule } from 'src/customer/customers.module';

@Module({
  imports: [TypeOrmModule.forFeature([SalesInvoice, SalesInvoiceItem]), CustomersModule],
  controllers: [SalesInvoicesController],
  providers: [SalesInvoicesService, SalesInvoicesLibrary, SalesInvoicesModel],
  exports: [SalesInvoicesLibrary], // exported so DashboardModule can call getTodayTotalPending()
})
export class SalesInvoicesModule {}
