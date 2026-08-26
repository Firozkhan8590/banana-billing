import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { CustomerLedgerService } from '../service/customer-ledger.service';

@Controller('customers')
export class CustomerLedgerController {
  constructor(private readonly customerLedgerService: CustomerLedgerService) {}

  // GET /customers/3/ledger
  @Get(':id/ledger')
  getLedger(@Param('id', ParseIntPipe) id: number) {
    return this.customerLedgerService.getLedger(id);
  }
}
