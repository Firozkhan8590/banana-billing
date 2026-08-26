import axiosClient from './axiosClient';

export interface HighPendingCustomer {
  customerId: number;
  customerName: string;
  outstandingBalance: number;
  lastInvoiceDate: string;
  severity: 'high' | 'medium' | 'low';
}

export interface DashboardSummary {
  totalCustomers: number;
  totalSuppliers: number;
  todayExpense: number;
  todayPendingAmount: number;
  alerts: {
    highPendingCustomers: HighPendingCustomer[];
  };
}

export const getDashboardSummary = () =>
  axiosClient.get<DashboardSummary>('/dashboard/summary');