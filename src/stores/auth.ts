import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { useRouter } from 'vue-router'
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth'
import { auth } from '@/services/firebase'
import { authService } from '@/services/auth.service'

export const useAuthStore = defineStore('auth', () => {
  const router = useRouter()
  const user = ref<User | null>(null)
  const isLoading = ref(false)
  const isInitialized = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!user.value)
  const isAdmin = computed(() => true)

  function init() {
    onAuthStateChanged(auth, async (firebaseUser) => {
      user.value = firebaseUser

      // Si hay sesión de Firebase, sincronizar con el backend
      if (firebaseUser) {
        try {
          await authService.loginWithFirebase()
        } catch (e) {
          // El backend puede no estar disponible en desarrollo — no bloquear
          console.warn('[auth] No se pudo sincronizar con el backend:', e)
        }
      } else {
        authService.clearTokens()
      }

      isInitialized.value = true
    })
  }

  async function login(email: string, password: string) {
    isLoading.value = true
    error.value = null
    try {
      await signInWithEmailAndPassword(auth, email, password)
      // onAuthStateChanged llama a authService.loginWithFirebase() automáticamente
      await router.push('/dashboard')
    } catch (e: unknown) {
      error.value = getErrorMessage((e as { code?: string }).code ?? '')
    } finally {
      isLoading.value = false
    }
  }

  async function logout() {
    await signOut(auth)
    authService.clearTokens()
    user.value = null
    router.push('/login')
  }

  function getErrorMessage(code: string): string {
    const messages: Record<string, string> = {
      'auth/user-not-found':         'No existe una cuenta con ese correo',
      'auth/wrong-password':         'Contraseña incorrecta',
      'auth/invalid-email':          'El correo no es válido',
      'auth/user-disabled':          'Esta cuenta está deshabilitada',
      'auth/too-many-requests':      'Demasiados intentos. Intenta más tarde',
      'auth/invalid-credential':     'Correo o contraseña incorrectos',
      'auth/network-request-failed': 'Sin conexión a internet',
    }
    return messages[code] ?? 'Ocurrió un error. Intenta de nuevo'
  }

  return { user, isLoading, isInitialized, error, isAuthenticated, isAdmin, init, login, logout }
})