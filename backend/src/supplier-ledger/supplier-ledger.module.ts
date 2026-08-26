import { Module } from '@nestjs/common';
import { SupplierLedgerController } from './controller/supplier-ledger.controller';
import { SupplierLedgerService } from './service/supplier-ledger.service';
import { SupplierLedgerLibrary } from './library/supplier-ledger.library';
import { SuppliersModule } from '../suppliers/suppliers.module';
import { PurchaseInvoicesModule } from '../purchase-invoices/purchase-invoices.module';

// Reads-only, same as CustomerLedgerModule - no circular dependency since
// neither SuppliersModule nor PurchaseInvoicesModule imports this back.
@Module({
  imports: [SuppliersModule, PurchaseInvoicesModule],
  controllers: [SupplierLedgerController],
  providers: [SupplierLedgerService, SupplierLedgerLibrary],
})
export class SupplierLedgerModule {}
