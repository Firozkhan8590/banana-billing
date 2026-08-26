import { Injectable, NotFoundException } from '@nestjs/common';
import { ExpensesModel } from '../model/expenses.model';
import { CreateExpenseDto } from '../dto/create-expense.dto';
import { UpdateExpenseDto } from '../dto/update-expense.dto';
import { ExpenseListQueryDto } from '../dto/expense-list-query.dto';

@Injectable()
export class ExpensesLibrary {
  constructor(private readonly expensesModel: ExpensesModel) {}

  async createExpense(dto: CreateExpenseDto) {
    // No duplicate-check rule here - unlike customers/suppliers, it's
    // completely normal to log two separate expenses in the same category
    // on the same day (e.g. two different transport costs).
    await this.expensesModel.insertExpense(dto);
    return({
      status: "success",
      message: "saved_successsfully"
    })
  }

  async getAllExpenses(query: ExpenseListQueryDto) {
    const data = await this.expensesModel.findAllExpenses(query);
    return({
      status: "success",
      data: data.data,
      total:data.total
    })
  }

  async getExpenseById(id: number) {
    const expense = await this.expensesModel.findExpenseById(id);
    if (!expense) {
      throw new NotFoundException(`Expense ${id} not found`);
    }
    return({
      status: "success",
      data: expense
    })
  }

  async updateExpense(id: number, dto: UpdateExpenseDto) {
    await this.getExpenseById(id);
    const updated = await this.expensesModel.updateExpenseById(id, dto);
    return({
      status: "success",
      data: updated
    })
  }

  async deleteExpense(id: number) {
    await this.getExpenseById(id);
    await this.expensesModel.deleteExpenseById(id);
    return({
      status: "success",
      message: "deleted_successfully"
    });
  }

  // Used by the dashboard module for "today's total expense"
  async getTodayTotalExpense() {
    return await this.expensesModel.getTodayTotalExpense();
  }
}
