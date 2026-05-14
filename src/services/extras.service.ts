import api from './api'

export interface Extra {
  id: number
  name: string
  price: number
  isAvailable: boolean
}

export const extrasService = {
  /** GET /api/extras/ */
  async getAll() {
    const { data } = await api.get<Extra[]>('/extras/')
    return Array.isArray(data) ? data : (data as any).results ?? []
  },

  /** GET /api/extras/{id}/ */
  async getById(id: number) {
    const { data } = await api.get<Extra>(`/extras/${id}/`)
    return data
  },

  /** POST /api/extras/ */
  async create(payload: Omit<Extra, 'id'>) {
    const { data } = await api.post<Extra>('/extras/', payload)
    return data
  },

  /** PUT /api/extras/{id}/ */
  async update(id: number, payload: Partial<Omit<Extra, 'id'>>) {
    const { data } = await api.put<Extra>(`/extras/${id}/`, payload)
    return data
  },

  /** DELETE /api/extras/{id}/ */
  async delete(id: number) {
    await api.delete(`/extras/${id}/`)
  },
}