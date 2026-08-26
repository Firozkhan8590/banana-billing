import axiosClient from './axiosClient';

export interface Expense {
  id: number;
  expenseDate: string;
  category: string;
  description: string | null;
  amount: string; // DECIMAL column - arrives as a string
  createdAt: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ExpenseListQuery {
  search?: string;
  category?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface ExpenseFormPayload {
  expenseDate: string;
  category: string;
  description?: string;
  amount: number;
}

export const listExpenses = (query: ExpenseListQuery) =>
  axiosClient.post<PaginatedResult<Expense>>('/expenses/list', query);

export const createExpense = (payload: ExpenseFormPayload) =>
  axiosClient.post<Expense>('/expenses', payload);

export const updateExpense = (id: number, payload: Partial<ExpenseFormPayload>) =>
  axiosClient.patch<Expense>(`/expenses/${id}`, payload);

export const deleteExpense = (id: number) => axiosClient.delete(`/expenses/${id}`);