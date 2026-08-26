import { Injectable } from '@nestjs/common';
import { CustomerLedgerLibrary } from '../library/customer-ledger.library';

@Injectable()
export class CustomerLedgerService {
  constructor(private readonly customerLedgerLibrary: CustomerLedgerLibrary) {}

  getLedger(customerId: number) {
    return this.customerLedgerLibrary.getLedger(customerId);
  }
}
