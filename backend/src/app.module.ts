import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/jwt-auth.guard';

import { Admin } from './auth/entities/admin.entity';
import { Customer } from './customer/entities/customer.entity';
import { CustomersModule } from './customer/customers.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { Supplier } from './suppliers/entities/supplier.entity';
import { Product } from './products/entities/product.entity';
import { ProductsModule } from './products/products.module';
import { ExpensesModule } from './expenses/expenses.module';
import { Expense } from './expenses/entities/expense.entity';
import { SalesInvoice } from './sales-invoices/entities/sales-invoice.entity';
import { SalesInvoicesModule } from './sales-invoices/sales-invoices.module';
import { SalesInvoiceItem } from './sales-invoices/entities/sales-invoice-item.entity';
import { PurchaseInvoicesModule } from './purchase-invoices/purchase-invoices.module';
import { PurchaseInvoice } from './purchase-invoices/entities/purchase-invoice.entity';
import { PurchaseInvoiceItem } from './purchase-invoices/entities/purchase-invoice-item.entity';
import { CustomerLedgerModule } from './customer-ledger/customer-ledger.module';
import { SupplierLedgerModule } from './supplier-ledger/supplier-ledger.module';
import { DashboardService } from './dashboard/service/dashboard.service';
import { DashboardModule } from './dashboard/dashboard.module';


@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        entities: [Admin, Customer, Supplier, Product, Expense, SalesInvoice, SalesInvoiceItem, PurchaseInvoice, PurchaseInvoiceItem],
        synchronize: false
      }),
    }),
    AuthModule,
    CustomersModule,
    SuppliersModule,
    ProductsModule,
    ExpensesModule,
    SalesInvoicesModule,
    PurchaseInvoicesModule,
    CustomerLedgerModule,
    SupplierLedgerModule,
    DashboardModule
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}