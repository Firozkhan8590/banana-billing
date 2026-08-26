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
import { ExpensesService } from '../service/expenses.service';
import { CreateExpenseDto } from '../dto/create-expense.dto';
import { UpdateExpenseDto } from '../dto/update-expense.dto';
import { ExpenseListQueryDto } from '../dto/expense-list-query.dto';

@Controller('expenses')
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Post()
  async create(@Body() dto: CreateExpenseDto) {
    return await this.expensesService.createExpense(dto);
  }

  // POST /expenses/list  { "category": "Transport", "dateFrom": "2026-07-01", "dateTo": "2026-07-19" }
  @Post('list')
  async findAll(@Body() query: ExpenseListQueryDto) {
    return await this.expensesService.getAllExpenses(query);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return await this.expensesService.getExpenseById(id);
  }

  @Patch(':id')
  async update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateExpenseDto) {
    return await this.expensesService.updateExpense(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return await this.expensesService.deleteExpense(id);
  }
}
