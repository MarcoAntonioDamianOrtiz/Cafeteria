import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { useRouter } from 'vue-router'
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth'
import { auth, googleProvider } from '@/services/firebase'

export const useAuthStore = defineStore('auth', () => {
  const router = useRouter()

  const user = ref<User | null>(null)
  const isLoading = ref(false)
  const isInitialized = ref(false) // evita flash de login al recargar
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => !!user.value)

  // Firebase mantiene la sesión automáticamente
  // Este listener se dispara al cargar la app y cuando cambia el auth state
  function init() {
    onAuthStateChanged(auth, (firebaseUser) => {
      user.value = firebaseUser
      isInitialized.value = true
    })
  }

  // Login con email y contraseña
  async function login(email: string, password: string) {
    isLoading.value = true
    error.value = null
    try {
      await signInWithEmailAndPassword(auth, email, password)
      await router.push('/dashboard')
    } catch (e: unknown) {
      const err = e as { code?: string }
      error.value = getErrorMessage(err.code ?? '')
    } finally {
      isLoading.value = false
    }
  }

  // Login con Google
  async function loginWithGoogle() {
    isLoading.value = true
    error.value = null
    try {
      await signInWithPopup(auth, googleProvider)
      await router.push('/dashboard')
    } catch (e: unknown) {
      const err = e as { code?: string }
      // Si el usuario cerró el popup no mostramos error
      if (err.code !== 'auth/popup-closed-by-user') {
        error.value = getErrorMessage(err.code ?? '')
      }
    } finally {
      isLoading.value = false
    }
  }

  async function logout() {
    await signOut(auth)
    user.value = null
    router.push('/login')
  }

  // Mensajes de error en español
  function getErrorMessage(code: string): string {
    const messages: Record<string, string> = {
      'auth/user-not-found':        'No existe una cuenta con ese correo',
      'auth/wrong-password':        'Contraseña incorrecta',
      'auth/invalid-email':         'El correo no es válido',
      'auth/user-disabled':         'Esta cuenta está deshabilitada',
      'auth/too-many-requests':     'Demasiados intentos. Intenta más tarde',
      'auth/invalid-credential':    'Correo o contraseña incorrectos',
      'auth/network-request-failed':'Sin conexión a internet',
    }
    return messages[code] ?? 'Ocurrió un error. Intenta de nuevo'
  }

  return {
    user,
    isLoading,
    isInitialized,
    error,
    isAuthenticated,
    init,
    login,
    loginWithGoogle,
    logout,
  }
})