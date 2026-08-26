import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { CustomersModel } from '../model/customers.model';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { ListQueryDto } from '../../common/dto/list-query.dto';

// LIBRARY = BUSINESS LOGIC
// This is where the actual rules of the banana shop live - not just
// "save whatever was sent". Right now that's: no duplicate phone numbers,
// and 404 when a customer doesn't exist. As the app grows, things like
// "can't delete a customer with a pending balance" also belong here.
@Injectable()
export class CustomersLibrary {
  constructor(private readonly customersModel: CustomersModel) {}

  async createCustomer(dto: CreateCustomerDto) {
    const existing = await this.customersModel.findCustomerByPhone(dto.phoneNumber);
    if (existing) {
      throw new ConflictException(
        `A customer with phone number ${dto.phoneNumber} already exists`,
      );
    }
    await this.customersModel.insertCustomer(dto);
    return({
      status: "success",
      message: "saved_successfully"
    })
  }

  async getAllCustomers(query: ListQueryDto) {
    const data = await this.customersModel.findAllCustomers(query);
    return({
      status: "success",
      data: data.data,
      total: data.total
    })
  }

  async getCustomerById(id: number) {
    const customer = await this.customersModel.findCustomerById(id);
    if (!customer) {
      throw new NotFoundException(`Customer ${id} not found`);
    }
    return customer;
  }

  async updateCustomer(id: number, dto: UpdateCustomerDto) {
    await this.getCustomerById(id); // throws 404 if it doesn't exist
    await this.customersModel.updateCustomerById(id, dto);
    return({
      status: "success",
      message: "updated_successfully"
    })
  }

  async deleteCustomer(id: number) {
    await this.getCustomerById(id); // throws 404 if it doesn't exist
    await this.customersModel.deleteCustomerById(id);
    return({
      status: "success",
      message: "deleted_successfully"
    })
  }

  // Used later by the dashboard module for "total customers"
  getTotalCustomerCount() {
    return this.customersModel.countCustomers();
  }
}
