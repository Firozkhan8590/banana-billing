import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Supplier } from './entities/supplier.entity';
import { SuppliersController } from './controller/suppliers.controller';
import { SuppliersService } from './service/suppliers.service';
import { SuppliersLibrary } from './library/suppliers.library';
import { SuppliersModel } from './model/suppliers.model';

@Module({
  imports: [TypeOrmModule.forFeature([Supplier])],
  controllers: [SuppliersController],
  providers: [SuppliersService, SuppliersLibrary, SuppliersModel],
  exports: [SuppliersLibrary], // exported so DashboardModule can call getTotalSupplierCount()
})
export class SuppliersModule {}
