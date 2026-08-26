import { Injectable } from '@nestjs/common';
import { ExpensesLibrary } from '../library/expenses.library';
import { CreateExpenseDto } from '../dto/create-expense.dto';
import { UpdateExpenseDto } from '../dto/update-expense.dto';
import { ExpenseListQueryDto } from '../dto/expense-list-query.dto';

@Injectable()
export class ExpensesService {
  constructor(private readonly expensesLibrary: ExpensesLibrary) {}

  async createExpense(dto: CreateExpenseDto) {
    return await this.expensesLibrary.createExpense(dto);
  }

  async getAllExpenses(query: ExpenseListQueryDto) {
    return await this.expensesLibrary.getAllExpenses(query);
  }

  async getExpenseById(id: number) {
    return await this.expensesLibrary.getExpenseById(id);
  }

  async updateExpense(id: number, dto: UpdateExpenseDto) {
    return await this.expensesLibrary.updateExpense(id, dto);
  }

  async deleteExpense(id: number) {
    return await this.expensesLibrary.deleteExpense(id);
  }
}
