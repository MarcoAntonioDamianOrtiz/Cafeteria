import api from './api'
import type { Order } from '@/types/order.types'
import type { PaginatedResponse, OrderStatus } from '@/types/api.types'

export const ordersService = {
  async getAll(params?: { page?: number; status?: OrderStatus; date?: string }) {
    const { data } = await api.get<PaginatedResponse<Order>>('/orders/', { params })
    return data
  },

  async getById(id: number) {
    const { data } = await api.get<Order>(`/orders/${id}/`)
    return data
  },

  async updateStatus(id: number, status: OrderStatus) {
    const { data } = await api.patch<Order>(`/orders/${id}/`, { status })
    return data
  },

  async getDailySummary(date?: string) {
    const { data } = await api.get('/orders/daily-summary/', { params: { date } })
    return data
  },
}
