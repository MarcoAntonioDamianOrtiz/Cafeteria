import api from './api'
import type { Product, ProductFormData } from '@/types/product.types'
import type { PaginatedResponse } from '@/types/api.types'

export const productsService = {
  async getAll(params?: { page?: number; category?: number; search?: string }) {
    const { data } = await api.get<PaginatedResponse<Product>>('/products/', { params })
    return data
  },

  async getById(id: number) {
    const { data } = await api.get<Product>(`/products/${id}/`)
    return data
  },

  async create(formData: ProductFormData) {
    const form = new FormData()
    Object.entries(formData).forEach(([key, val]) => {
      if (val !== undefined) form.append(key, val as string | Blob)
    })
    const { data } = await api.post<Product>('/products/', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  async update(id: number, formData: Partial<ProductFormData>) {
    const form = new FormData()
    Object.entries(formData).forEach(([key, val]) => {
      if (val !== undefined) form.append(key, val as string | Blob)
    })
    const { data } = await api.patch<Product>(`/products/${id}/`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  async delete(id: number) {
    await api.delete(`/products/${id}/`)
  },

  async toggleAvailability(id: number, isAvailable: boolean) {
    const { data } = await api.patch<Product>(`/products/${id}/`, { isAvailable })
    return data
  },
}