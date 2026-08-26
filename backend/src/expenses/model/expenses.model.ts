import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from '../entities/expense.entity';
import { CreateExpenseDto } from '../dto/create-expense.dto';
import { UpdateExpenseDto } from '../dto/update-expense.dto';
import { ExpenseListQueryDto } from '../dto/expense-list-query.dto';
import { PaginatedResult } from '../../common/dto/list-query.dto';
import { handleDbError } from '../../common/utils/handle-db-error.util';

@Injectable()
export class ExpensesModel {
  private readonly sortableFields = ['expenseDate', 'category', 'amount', 'createdAt'];

  constructor(
    @InjectRepository(Expense)
    private readonly repo: Repository<Expense>,
  ) {}

  async findAllExpenses(query: ExpenseListQueryDto): Promise<PaginatedResult<Expense>> {
    try {
      const page = query.page ?? 1;
      const limit = query.limit ?? 10;
      const sortOrder = query.sortOrder ?? 'DESC';
      const sortBy = this.sortableFields.includes(query.sortBy ?? '')
        ? (query.sortBy as string)
        : 'expenseDate';

      const qb = this.repo.createQueryBuilder('expense');

      if (query.search) {
        qb.andWhere(
          '(expense.category LIKE :search OR expense.description LIKE :search)',
          { search: `%${query.search}%` },
        );
      }

      if (query.category) {
        qb.andWhere('expense.category = :category', { category: query.category });
      }

      if (query.dateFrom) {
        qb.andWhere('expense.expenseDate >= :dateFrom', { dateFrom: query.dateFrom });
      }

      if (query.dateTo) {
        qb.andWhere('expense.expenseDate <= :dateTo', { dateTo: query.dateTo });
      }

      qb.orderBy(`expense.${sortBy}`, sortOrder)
        .skip((page - 1) * limit)
        .take(limit);

      const [data, total] = await qb.getManyAndCount();

      return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
    } catch (error) {
      handleDbError(error, 'fetching expenses');
    }
  }

  async findExpenseById(id: number): Promise<Expense | null> {
    try {
      return await this.repo.findOne({ where: { id } });
    } catch (error) {
      handleDbError(error, `fetching expense ${id}`);
    }
  }

  async insertExpense(data: CreateExpenseDto): Promise<Expense> {
    try {
      const expense = this.repo.create(data);
      return await this.repo.save(expense);
    } catch (error) {
      handleDbError(error, 'creating expense');
    }
  }

  async updateExpenseById(id: number, data: UpdateExpenseDto): Promise<Expense | null> {
    try {
      await this.repo.update(id, data);
      return await this.findExpenseById(id);
    } catch (error) {
      handleDbError(error, `updating expense ${id}`);
    }
  }

  async deleteExpenseById(id: number): Promise<void> {
    try {
      await this.repo.delete(id);
    } catch (error) {
      handleDbError(error, `deleting expense ${id}`);
    }
  }

  // Used by the dashboard module for "today's total expense"
  async getTodayTotalExpense(): Promise<number> {
    try {
      const result = await this.repo
        .createQueryBuilder('expense')
        .select('COALESCE(SUM(expense.amount), 0)', 'total')
        .where('expense.expenseDate = CURDATE()')
        .getRawOne();
      return Number(result.total);
    } catch (error) {
      handleDbError(error, "calculating today's total expense");
    }
  }
}
