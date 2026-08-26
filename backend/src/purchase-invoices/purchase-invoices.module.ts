import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PurchaseInvoice } from './entities/purchase-invoice.entity';
import { PurchaseInvoiceItem } from './entities/purchase-invoice-item.entity';
import { PurchaseInvoicesController } from './controller/purchase-invoices.controller';
import { PurchaseInvoicesService } from './service/purchase-invoices.service';
import { PurchaseInvoicesLibrary } from './library/purchase-invoices.library';
import { PurchaseInvoicesModel } from './model/purchase-invoices.model';
import { SuppliersModule } from '../suppliers/suppliers.module';

@Module({
  imports: [TypeOrmModule.forFeature([PurchaseInvoice, PurchaseInvoiceItem]), SuppliersModule],
  controllers: [PurchaseInvoicesController],
  providers: [PurchaseInvoicesService, PurchaseInvoicesLibrary, PurchaseInvoicesModel],
  exports: [PurchaseInvoicesLibrary],
})
export class PurchaseInvoicesModule {}
