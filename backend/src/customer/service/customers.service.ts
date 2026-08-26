import { Injectable } from '@nestjs/common';
import { CustomersLibrary } from '../library/customers.library';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { ListQueryDto } from '../../common/dto/list-query.dto';

// SERVICE
// Deliberately thin. Its only job is to gather what the controller needs
// and hand it to the library. No business rules and no DB calls belong
// here - if you're tempted to add an if/else, it goes in the library instead.
@Injectable()
export class CustomersService {
  constructor(private readonly customersLibrary: CustomersLibrary) {}

  createCustomer(dto: CreateCustomerDto) {
    return this.customersLibrary.createCustomer(dto);
  }

  getAllCustomers(query: ListQueryDto) {
    return this.customersLibrary.getAllCustomers(query);
  }

  getCustomerById(id: number) {
    return this.customersLibrary.getCustomerById(id);
  }

  updateCustomer(id: number, dto: UpdateCustomerDto) {
    return this.customersLibrary.updateCustomer(id, dto);
  }

  deleteCustomer(id: number) {
    return this.customersLibrary.deleteCustomer(id);
  }
}
