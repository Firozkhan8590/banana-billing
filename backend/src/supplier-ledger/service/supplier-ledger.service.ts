import { Injectable } from '@nestjs/common';
import { SupplierLedgerLibrary } from '../library/supplier-ledger.library';

@Injectable()
export class SupplierLedgerService {
  constructor(private readonly supplierLedgerLibrary: SupplierLedgerLibrary) {}

  getLedger(supplierId: number) {
    return this.supplierLedgerLibrary.getLedger(supplierId);
  }
}
