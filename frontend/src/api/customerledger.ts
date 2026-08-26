import axiosClient from './axiosClient'; // ← was: import api from "axios";

export interface LedgerCustomer {
  outstandingBalance(outstandingBalance: any): import("react").ReactNode;
  id: number;
  name: string;
  phoneNumber: string;
  email: string | null; // backend sends null, not undefined, when empty
}

export interface LedgerInvoice {
  id: number;
  invoiceNo: string;
  invoiceDate: string;
  totalAmount: string;   // DECIMAL columns arrive as strings, not numbers - see note below
  paidAmount: string;
  pendingAmount: string;
  outstandingPayment: number;
  paymentMethod: string | null;
}

export interface CustomerLedgerResponse {
  customer: LedgerCustomer;
  invoices: LedgerInvoice[];
  totalBilled: number;
  totalPaid: number;
  totalDue: number;
  outstandingBalance: number;
}

export const getCustomerLedger = async (
  customerId: number,
): Promise<CustomerLedgerResponse> => {
  const response = await axiosClient.get<CustomerLedgerResponse>(
    `/customers/${customerId}/ledger`,
  );
  return response.data; // single .data - confirmed, no wrapper on this backend
};