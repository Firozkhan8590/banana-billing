import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { SupplierLedgerService } from '../service/supplier-ledger.service';

@Controller('suppliers')
export class SupplierLedgerController {
  constructor(private readonly supplierLedgerService: SupplierLedgerService) {}

  // GET /suppliers/2/ledger
  @Get(':id/ledger')
  getLedger(@Param('id', ParseIntPipe) id: number) {
    return this.supplierLedgerService.getLedger(id);
  }
}
