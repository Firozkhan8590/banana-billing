import type { CreatePurchaseInvoicePayload, DeleteResult, PurchaseInvoiceListQuery, PurchaseInvoiceListResult, PurchaseInvoiceResponse, UpdatePurchaseInvoicePayload } from '../types/purchaseinvoice';
import axiosClient from './axiosClient';


export const listPurchaseInvoices = (query: PurchaseInvoiceListQuery) =>
  axiosClient.post<PurchaseInvoiceListResult>('/purchase-invoices/list', query);

export const getPurchaseInvoiceById = (id: number) =>
  axiosClient.get<PurchaseInvoiceResponse>(`/purchase-invoices/${id}`);

export const createPurchaseInvoice = (payload: CreatePurchaseInvoicePayload) =>
  axiosClient.post<PurchaseInvoiceResponse>('/purchase-invoices', payload);

export const updatePurchaseInvoice = (id: number, payload: UpdatePurchaseInvoicePayload) =>
  axiosClient.patch<PurchaseInvoiceResponse>(`/purchase-invoices/${id}`, payload);

export const deletePurchaseInvoice = (id: number) =>
  axiosClient.delete<DeleteResult>(`/purchase-invoices/${id}`);