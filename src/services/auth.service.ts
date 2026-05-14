import api from './api'
import { auth } from './firebase'

export const authService = {
  /**
   * Envía el token de Firebase al backend para autenticarse.
   * El backend devuelve un JWT propio (access + refresh).
   */
  async loginWithFirebase() {
    const user = auth.currentUser
    if (!user) throw new Error('No hay usuario de Firebase autenticado')

    const idToken = await user.getIdToken()

    const { data } = await api.post('/auth/firebase/', { id_token: idToken })

    if (data.access) {
      localStorage.setItem('access_token', data.access)
    }
    if (data.refresh) {
      localStorage.setItem('refresh_token', data.refresh)
    }

    return data
  },

  /** Obtiene el perfil del usuario actualmente autenticado en el backend */
  async getMe() {
    const { data } = await api.get('/auth/me/')
    return data
  },

  /** Limpia los tokens del localStorage */
  clearTokens() {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  },
}