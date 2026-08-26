import axiosClient from "./axiosClient";

export interface Customer {
  id: number;
  name: string;
  phoneNumber: string;
  email: string | null;
  address: string | null;
  outstandingBalance: number;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerListResponse {
  status: string;
  data: Customer[];
  total: number;
}

export interface ApiResponse {
  status: string;
  message: string;
}

export interface CustomerListQuery {
  search?: string;
  page?: number;
  limit?: number;
  name?: string;
  sort?: string;
}

export interface CustomerFormPayload {
  name: string;
  phoneNumber: string;
  email?: string;
  address?: string;
  outstandingBalance?: number;
}

export const listCustomers = (query: CustomerListQuery) =>
  axiosClient.post<CustomerListResponse>("/customers/list", query);

export const createCustomer = (payload: CustomerFormPayload) =>
  axiosClient.post<ApiResponse>("/customers/save", payload);

export const updateCustomer = (
  id: number,
  payload: Partial<CustomerFormPayload>
) =>
  axiosClient.patch<ApiResponse>(`/customers/${id}`, payload);

export const deleteCustomer = (id: number) =>
  axiosClient.delete<ApiResponse>(`/customers/${id}`);