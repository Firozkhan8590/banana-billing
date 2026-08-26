import axiosClient from "./axiosClient";

export interface Product {
  id: number;
  name: string;
  unit: string | null;
  defaultRate: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListResponse {
  status: string;
  data: Product[];
  total: number;
}

export interface ApiResponse {
  status: string;
  message: string;
}

export interface ProductListQuery {
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
  unit?: string;
}

export interface ProductFormPayload {
  name: string;
  unit?: string;
  defaultRate?: number;
}

export const listProducts = (query: ProductListQuery) =>
  axiosClient.post<ProductListResponse>("/products/list", query);

export const createProduct = (payload: ProductFormPayload) =>
  axiosClient.post<ApiResponse>("/products", payload);

export const updateProduct = (
  id: number,
  payload: Partial<ProductFormPayload>
) =>
  axiosClient.patch<ApiResponse>(`/products/${id}`, payload);

export const deleteProduct = (id: number) =>
  axiosClient.delete<ApiResponse>(`/products/${id}`);

export const getProductById = (id: number) =>
  axiosClient.get<{ status: string; data: Product }>(`/products/${id}`);