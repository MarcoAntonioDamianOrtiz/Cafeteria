import api from './api'

export interface Payment {
  id: number
  order: number
  amount: number
  method: string
  status: string
  createdAt: string
}

export const paymentsService = {
  /** POST /api/payments/create/ */
  async create(payload: { order: number; method: string; amount: number }) {
    const { data } = await api.post<Payment>('/payments/create/', payload)
    return data
  },

  /** POST /api/payments/confirm/ */
  async confirm(payload: { payment_id: number; [key: string]: unknown }) {
    const { data } = await api.post<Payment>('/payments/confirm/', payload)
    return data
  },

  /** GET /api/payments/{id}/ */
  async getById(id: number) {
    const { data } = await api.get<Payment>(`/payments/${id}/`)
    return data
  },

  /** GET /api/payments/my/ — historial de pagos del usuario */
  async getMy() {
    const { data } = await api.get<Payment[]>('/payments/my/')
    return Array.isArray(data) ? data : (data as any).results ?? []
  },
}