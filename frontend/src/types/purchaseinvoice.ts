// ---------- Payment method (shared with Sales Invoice too) ----------

export type PaymentMethod = 'Cash' | 'UPI' | 'Bank';

// ---------- What you send TO the backend ----------

export interface CreatePurchaseInvoiceItemPayload {
  productId?: number;
  itemName: string;
  totalQty: number;
  units: number;
  stemFactor: number;
  rate: number;
}

export interface CreatePurchaseInvoicePayload {
  supplierId: number;
  invoiceDate: string; // format: YYYY-MM-DD
  paymentMethod?: PaymentMethod; // required only if paidAmount > 0
  paidAmount?: number;
  outstandingPayment?: number;
  notes?: string;
  items: CreatePurchaseInvoiceItemPayload[];
}

export type UpdatePurchaseInvoicePayload = Partial<CreatePurchaseInvoicePayload>;

// ---------- What you receive FROM the backend ----------

export interface PurchaseInvoiceItemResponse {
  id: number;
  invoiceId: number;
  productId: number | null;
  itemName: string;
  totalQty: string;      // backend sends DECIMAL columns as strings
  units: number;
  stemFactor: string;
  deductionQty: string;  // DB-generated: units * stemFactor
  netQty: string;        // DB-generated: totalQty - deductionQty
  rate: string;
  amount: string;        // DB-generated: netQty * rate
}

export interface SupplierSummary {
  id: number;
  name: string;
  phoneNumber: string;
  address: string | null;
  outstandingBalance?: number;
}

export interface PurchaseInvoiceResponse {
  data: any;
  id: number;
  invoiceNo: string;
  supplierId: number;
  supplier: SupplierSummary;
  invoiceDate: string;
  totalAmount: string;
  paidAmount: string;
  outstandingPayment?: number;
  paymentMethod: PaymentMethod | null;
  pendingAmount: string; // DB-generated: totalAmount - paidAmount
  notes: string | null;
  items: PurchaseInvoiceItemResponse[];
  createdAt: string;
  updatedAt: string;
  previousOutstanding?: number;
  displayPendingAmount: number,
}

// ---------- List/filter query ----------

export interface PurchaseInvoiceListQuery {
  search?: string;
  page?: number;
  limit?: number;
  supplierId?: number;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: 'invoiceDate' | 'totalAmount' | 'createdAt';
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export type PurchaseInvoiceListResult = PaginatedResult<PurchaseInvoiceResponse>;

// ---------- Delete response ----------

export interface DeleteResult {
  deleted: boolean;
}