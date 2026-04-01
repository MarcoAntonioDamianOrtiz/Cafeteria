<script setup lang="ts">
import { ref } from 'vue'
import { useUiStore } from '@/stores/ui'
import { useRoute } from 'vue-router'
import { useExport } from '@/composables/useExport'

const ui = useUiStore()
const route = useRoute()
const { exportToExcel } = useExport()

const isExporting = ref(false)

const titles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/orders': 'Pedidos',
  '/products': 'Productos',
  '/inventory': 'Inventario',
  '/reports': 'Ventas',
  '/users': 'Clientes',
  '/settings': 'Ajustes',
}

async function handleExport() {
  isExporting.value = true
  try {
    await exportToExcel()
  } finally {
    isExporting.value = false
  }
}
</script>

<template>
  <header class="bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-700 px-6 py-4 flex items-center justify-between shrink-0 transition-colors duration-200">
    <!-- Botón toggle sidebar + título -->
    <div class="flex items-center gap-4">
      <button
        class="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 flex items-center justify-center transition-colors"
        @click="ui.toggleSidebar()"
      >
        <span class="text-stone-600 dark:text-stone-300 text-sm">☰</span>
      </button>
      <div>
        <h1 class="text-lg font-bold text-stone-800 dark:text-stone-100">
          {{ titles[route.path] ?? 'Panel' }}
        </h1>
        <p class="text-xs text-stone-400 dark:text-stone-500">
          {{ new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) }}
        </p>
      </div>
    </div>

    <!-- Acciones -->
    <div class="flex items-center gap-3">
      <!-- Exportar -->
      <button
        class="flex items-center gap-2 px-4 py-2 text-sm text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 rounded-xl hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="isExporting"
        @click="handleExport"
      >
        <span v-if="isExporting" class="inline-block w-3 h-3 border-2 border-stone-400 border-t-transparent rounded-full animate-spin"></span>
        <span v-else>↓</span>
        <span class="hidden sm:inline">{{ isExporting ? 'Exportando...' : 'Exportar' }}</span>
      </button>

      <!-- Notificaciones -->
      <button
        class="relative w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 flex items-center justify-center transition-colors"
      >
        <span class="text-stone-600 dark:text-stone-300">🔔</span>
        <span class="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full"></span>
      </button>

      <!-- Modo oscuro -->
      <button
        class="w-9 h-9 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 flex items-center justify-center transition-colors"
        @click="ui.toggleDark()"
        :title="ui.isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'"
      >
        <span class="text-base">{{ ui.isDark ? '☀️' : '🌙' }}</span>
      </button>

      <!-- Volver a la tienda -->
      <button
        class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors"
      >
        <span>🏪</span>
        <span class="hidden sm:inline">Volver a la Tienda</span>
      </button>
    </div>
  </header>
</template>