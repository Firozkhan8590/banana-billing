import { Module } from '@nestjs/common';
import { CustomerLedgerController } from './controller/customer-ledger.controller';
import { CustomerLedgerService } from './service/customer-ledger.service';
import { CustomerLedgerLibrary } from './library/customer-ledger.library';

import { SalesInvoicesModule } from '../sales-invoices/sales-invoices.module';
import { CustomersModule } from 'src/customer/customers.module';

// This module only READS from the other two - neither imports this one
// back, so there's no circular dependency even though CustomersModule
// is already used inside SalesInvoicesModule.
@Module({
  imports: [CustomersModule, SalesInvoicesModule],
  controllers: [CustomerLedgerController],
  providers: [CustomerLedgerService, CustomerLedgerLibrary],
})
export class CustomerLedgerModule {}
