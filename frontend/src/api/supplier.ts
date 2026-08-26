import axiosClient from "./axiosClient";

export interface Supplier {
  id: number;
  name: string;
  phoneNumber: string;
  email: string | null;
  address: string | null;
  outstandingBalance: string;
  createdAt: string;
  updatedAt: string;
}

export interface SupplierListResponse {
  status: string;
  data: Supplier[];
  total: number;
}

export interface ApiResponse {
  status: string;
  message: string;
}

export interface SupplierListQuery {
  search?: string;
  page?: number;
  limit?: number;
  name?: string;
  sort?: string;
}

export interface SupplierFormPayload {
  name: string;
  phoneNumber: string;
  email?: string;
  address?: string;
  outstandingBalance?: number;
}

export const listSuppliers = (query: SupplierListQuery) =>
  axiosClient.post<SupplierListResponse>("/suppliers/list", query);

export const createSupplier = (payload: SupplierFormPayload) =>
  axiosClient.post<ApiResponse>("/suppliers", payload);

export const updateSupplier = (
  id: number,
  payload: Partial<SupplierFormPayload>
) =>
  axiosClient.patch<ApiResponse>(`/suppliers/${id}`, payload);

export const deleteSupplier = (id: number) =>
  axiosClient.delete<ApiResponse>(`/suppliers/${id}`);