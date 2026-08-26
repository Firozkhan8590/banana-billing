import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { CustomersService } from '../service/customers.service';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';
import { ListQueryDto } from '../../common/dto/list-query.dto';

// CONTROLLER
// This is where the API routes are written. It only knows about HTTP -
// it never touches TypeORM or business rules directly. It just calls
// the service and returns whatever comes back.
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post('save')
  create(@Body() dto: CreateCustomerDto) {
    return this.customersService.createCustomer(dto);
  }

  // POST /customers/list  { "search": "ravi", "page": 1, "limit": 10, "sortBy": "name", "sortOrder": "ASC" }
  @Post('list')
  findAll(@Body() query: ListQueryDto) {
    return this.customersService.getAllCustomers(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.getCustomerById(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCustomerDto) {
    return this.customersService.updateCustomer(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.deleteCustomer(id);
  }
}
