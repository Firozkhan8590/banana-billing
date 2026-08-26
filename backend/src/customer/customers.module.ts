import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer } from './entities/customer.entity';
import { CustomersController } from './controller/customers.controller';
import { CustomersService } from './service/customers.service';
import { CustomersLibrary } from './library/customers.library';
import { CustomersModel } from './model/customers.model';

@Module({
  imports: [TypeOrmModule.forFeature([Customer])],
  controllers: [CustomersController],
  providers: [CustomersService, CustomersLibrary, CustomersModel],
  exports: [CustomersLibrary], // exported so DashboardModule can call getTotalCustomerCount()
})
export class CustomersModule {}
