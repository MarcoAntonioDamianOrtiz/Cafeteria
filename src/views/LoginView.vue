<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
</script>

<template>
  <div class="min-h-screen bg-amber-50 flex">

    <!-- Panel izquierdo decorativo -->
    <div class="hidden lg:flex lg:w-1/2 bg-stone-900 flex-col items-center justify-center p-12 relative overflow-hidden">
      <div class="absolute top-0 left-0 w-72 h-72 bg-orange-500/10 rounded-full -translate-x-1/2 -translate-y-1/2"></div>
      <div class="absolute bottom-0 right-0 w-96 h-96 bg-orange-500/5 rounded-full translate-x-1/3 translate-y-1/3"></div>

      <div class="relative z-10 text-center space-y-6 max-w-sm">
        <div class="w-20 h-20 bg-orange-500 rounded-3xl flex items-center justify-center text-4xl mx-auto shadow-2xl shadow-orange-500/30">
          ☕
        </div>
        <div>
          <h1 class="text-4xl font-black text-white leading-tight">
            Cafetería<br/>
            <span class="text-orange-400">XD</span>
          </h1>
          <p class="text-stone-400 mt-3 text-sm leading-relaxed">
            Panel de administración para gestionar pedidos, productos, inventario y ventas en tiempo real.
          </p>
        </div>
        <div class="grid grid-cols-3 gap-4 pt-4">
          <div class="bg-stone-800 rounded-2xl p-4 text-center">
            <p class="text-2xl font-black text-orange-400">42</p>
            <p class="text-xs text-stone-400 mt-1">Pedidos hoy</p>
          </div>
          <div class="bg-stone-800 rounded-2xl p-4 text-center">
            <p class="text-2xl font-black text-orange-400">$1.2k</p>
            <p class="text-xs text-stone-400 mt-1">Ventas hoy</p>
          </div>
          <div class="bg-stone-800 rounded-2xl p-4 text-center">
            <p class="text-2xl font-black text-orange-400">35</p>
            <p class="text-xs text-stone-400 mt-1">Clientes</p>
          </div>
        </div>
      </div>
    </div>

    <!-- Panel derecho formulario -->
    <div class="w-full lg:w-1/2 flex items-center justify-center p-6">
      <div class="w-full max-w-md space-y-7">

        <!-- Header -->
        <div>
          <div class="flex items-center gap-3 mb-8 lg:hidden">
            <div class="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-xl">☕</div>
            <span class="font-black text-xl text-stone-800">Cafetería XD</span>
          </div>
          <h2 class="text-3xl font-black text-stone-800">Bienvenido</h2>
          <p class="text-stone-500 mt-1 text-sm">Inicia sesión para acceder al panel</p>
        </div>

        <!-- Botón Google -->
        <button
          type="button"
          :disabled="auth.isLoading"
          class="w-full flex items-center justify-center gap-3 py-3 bg-white border-2 border-stone-200 hover:border-orange-300 hover:bg-orange-50 rounded-xl text-sm font-semibold text-stone-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          @click="auth.loginWithGoogle()"
        >
          <!-- Icono Google SVG -->
          <svg class="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          Continuar con Google
        </button>

        <!-- Separador -->
        <div class="flex items-center gap-4">
          <div class="flex-1 h-px bg-stone-200"></div>
          <span class="text-xs text-stone-400 font-medium">o con tu correo</span>
          <div class="flex-1 h-px bg-stone-200"></div>
        </div>

        <!-- Formulario email/password -->
        <form class="space-y-4" @submit.prevent="auth.login(email, password)">

          <div class="space-y-1.5">
            <label class="text-sm font-semibold text-stone-700" for="email">Correo electrónico</label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm">✉</span>
              <input
                id="email"
                v-model="email"
                type="email"
                placeholder="admin@cafeteria.com"
                required
                autocomplete="email"
                class="w-full pl-10 pr-4 py-3 bg-white border border-stone-200 rounded-xl text-sm placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-semibold text-stone-700" for="password">Contraseña</label>
            <div class="relative">
              <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm">🔒</span>
              <input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••"
                required
                autocomplete="current-password"
                class="w-full pl-10 pr-12 py-3 bg-white border border-stone-200 rounded-xl text-sm placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
              />
              <button
                type="button"
                class="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition-colors"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? '🙈' : '👁' }}
              </button>
            </div>
          </div>

          <!-- Error -->
          <Transition name="fade">
            <div
              v-if="auth.error"
              class="flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-200 rounded-xl"
            >
              <span class="text-red-500">⚠</span>
              <p class="text-sm text-red-600 font-medium">{{ auth.error }}</p>
            </div>
          </Transition>

          <button
            type="submit"
            :disabled="auth.isLoading"
            class="w-full py-3.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed rounded-xl transition-all shadow-lg shadow-orange-200 hover:shadow-orange-300 hover:-translate-y-0.5 active:translate-y-0"
          >
            <span v-if="auth.isLoading" class="flex items-center justify-center gap-2">
              <svg class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
              </svg>
              Iniciando sesión...
            </span>
            <span v-else>Iniciar sesión</span>
          </button>

        </form>

        <p class="text-center text-xs text-stone-400">
          ¿Problemas para acceder? Contacta al
          <span class="text-orange-500 font-medium cursor-pointer hover:underline">administrador</span>
        </p>

      </div>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; transform: translateY(-4px); }
</style>