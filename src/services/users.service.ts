import api from './api'
import type { User } from '@/types/user.types'

export interface UserFormData {
  name: string
  email: string
  role: string
  isActive: boolean
}

export const usersService = {
  /** GET /api/users/ — lista todos los usuarios (requiere rol admin) */
  async getAll() {
    const { data } = await api.get<User[]>('/users/')
    // El backend puede devolver paginación o array directo
    return Array.isArray(data) ? data : (data as any).results ?? []
  },

  /** GET /api/users/{id}/ */
  async getById(id: number) {
    const { data } = await api.get<User>(`/users/${id}/`)
    return data
  },

  /** GET /api/users/me/ — perfil del usuario autenticado */
  async getMe() {
    const { data } = await api.get<User>('/users/me/')
    return data
  },

  /** PUT /api/users/me/ — actualizar perfil propio */
  async updateMe(payload: Partial<UserFormData>) {
    const { data } = await api.put<User>('/users/me/', payload)
    return data
  },

  /** DELETE /api/users/me/ — eliminar cuenta propia */
  async deleteMe() {
    await api.delete('/users/me/')
  },
}