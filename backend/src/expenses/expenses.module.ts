import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Expense } from './entities/expense.entity';
import { ExpensesController } from './controller/expenses.controller';
import { ExpensesService } from './service/expenses.service';
import { ExpensesLibrary } from './library/expenses.library';
import { ExpensesModel } from './model/expenses.model';

@Module({
  imports: [TypeOrmModule.forFeature([Expense])],
  controllers: [ExpensesController],
  providers: [ExpensesService, ExpensesLibrary, ExpensesModel],
  exports: [ExpensesLibrary], // exported so DashboardModule can call getTodayTotalExpense()
})
export class ExpensesModule {}
