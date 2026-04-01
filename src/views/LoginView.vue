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
          <p class="text-stone-500 mt-1 text-sm">Ingresa tus credenciales para acceder al panel</p>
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
                placeholder="usuario@cafeteria.com"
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

        <!-- Aviso restablecimiento de contraseña -->
        <div class="flex items-start gap-3 px-4 py-3.5 bg-stone-100 border border-stone-200 rounded-xl">
          <span class="text-stone-400 mt-0.5 shrink-0">ℹ</span>
          <p class="text-xs text-stone-500 leading-relaxed">
            ¿Olvidaste tu contraseña o no tienes acceso?
            <span class="font-semibold text-stone-700">Contacta al administrador</span>
            para que restablezca tus credenciales.
          </p>
        </div>

      </div>
    </div>
  </div>
</template>
