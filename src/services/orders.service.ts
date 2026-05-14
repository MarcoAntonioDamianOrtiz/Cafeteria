import api from './api'
import type { Order } from '@/types/order.types'
import type { OrderStatus } from '@/types/api.types'

export const ordersService = {
  /** GET /api/orders/ — lista todos los pedidos (admin/staff) */
  async getAll(params?: { status?: OrderStatus; date?: string; page?: number }) {
    const { data } = await api.get('/orders/', { params })
    return Array.isArray(data) ? data : (data as any).results ?? []
  },

  /** GET /api/orders/my/ — pedidos del usuario autenticado */
  async getMy() {
    const { data } = await api.get<Order[]>('/orders/my/')
    return Array.isArray(data) ? data : (data as any).results ?? []
  },

  /** GET /api/orders/{id}/ */
  async getById(id: number) {
    const { data } = await api.get<Order>(`/orders/${id}/`)
    return data
  },

  /**
   * PATCH /api/orders/{id}/status/
   * body: { status: OrderStatus }
   */
  async updateStatus(id: number, status: OrderStatus) {
    const { data } = await api.patch<Order>(`/orders/${id}/status/`, { status })
    return data
  },

  /**
   * POST /api/orders/ — crear nuevo pedido
   */
  async create(payload: {
    items: { product: number; quantity: number; notes?: string }[]
    notes?: string
    isDelivery?: boolean
    deliveryAddress?: string
  }) {
    const { data } = await api.post<Order>('/orders/', payload)
    return data
  },

  /** DELETE /api/orders/{id}/ — cancelar pedido */
  async cancel(id: number) {
    await api.delete(`/orders/${id}/`)
  },
}