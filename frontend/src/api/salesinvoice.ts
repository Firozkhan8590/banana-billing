import axiosClient from './axiosClient';

// ---------- Types ----------

export type PaymentMode = 'cash' | 'upi' | 'bank';

export interface ApiResponse<T> {
  status: string;
  data: T;
}

export interface SalesInvoiceItem {
  productId?: number;
  itemName: string;
  totalQty: number;
  units: number;
  stemFactor: number;
  rate: number;
}

export interface SalesInvoiceItemResponse extends SalesInvoiceItem {
  id: number;
  invoiceId: number;
  deductionQty: string;
  netQty: string;
  amount: string;
}

export interface SalesInvoice {
  paymentMethod: string;
  id: number;
  invoiceNo: string;
  customerId: number;
  customer: {
    id: number;
    name: string;
    phoneNumber: string;
    address: string | null;
    outstandingBalance: string;
  };
  invoiceDate: string;
  totalAmount: string;
  paidAmount: string;
  paymentMode: PaymentMode | null;
  pendingAmount: string;
  outstandingPayment: string;
  notes: string | null;
  displaypendingamount: number,
  items: SalesInvoiceItemResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SalesInvoiceListQuery {
  search?: string;
  page?: number;
  limit?: number;
  customerId?: number;
  dateFrom?: string;
  dateTo?: string;
}

export interface CreateSalesInvoicePayload {
  customerId: number;
  invoiceDate: string;
  paymentMode: PaymentMode;
  paidAmount?: number;
  outstandingPayment?: number;
  notes?: string;
  items: SalesInvoiceItem[];
}

// ---------- API calls ----------
// Every one of these returns data directly - our backend has no
// {status, message} wrapper anywhere, on any endpoint.

export const listSalesInvoices = (query: SalesInvoiceListQuery) =>
  axiosClient.post<PaginatedResult<SalesInvoice>>('/sales-invoices/list', query);

// export const getSalesInvoiceById = (id: number) =>
//   axiosClient.get<ApiResponse<SalesInvoice>>(`/sales-invoices/${id}`);
export const getSalesInvoiceById = (id: number) =>
  axiosClient.get<SalesInvoice>(`/sales-invoices/${id}`);

export const createSalesInvoice = (payload: CreateSalesInvoicePayload) =>
  axiosClient.post<SalesInvoice>('/sales-invoices', payload);

export const updateSalesInvoice = (id: number, payload: Partial<CreateSalesInvoicePayload>) =>
  axiosClient.patch<SalesInvoice>(`/sales-invoices/${id}`, payload);

export const deleteSalesInvoice = (id: number) =>
  axiosClient.delete<{ deleted: boolean }>(`/sales-invoices/${id}`);