import axiosClient from './axiosClient';

export interface LedgerSupplier {
  id: number;
  name: string;
  phoneNumber: string;
  email: string | null;
  outstandingBalance: string;
}

export interface LedgerInvoice {
  id: number;
  invoiceNo: string;
  invoiceDate: string;
  totalAmount: string; // DECIMAL columns arrive as strings
  paidAmount: string;
  pendingAmount: string;
  paymentMethod: string | null;
}

export interface SupplierLedgerResponse {
  supplier: LedgerSupplier;
  invoices: LedgerInvoice[];
  totalBilled: number;
  totalPaid: number;
  totalDue: number;
  outstandingBalance: number;
}

export const getSupplierLedger = async (
  supplierId: number,
): Promise<SupplierLedgerResponse> => {
  const response = await axiosClient.get<SupplierLedgerResponse>(
    `/suppliers/${supplierId}/ledger`,
  );
  return response.data; // single .data - confirmed, no wrapper on this backend
};