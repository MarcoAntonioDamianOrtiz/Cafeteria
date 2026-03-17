<script setup lang="ts">
import { useUiStore } from '@/stores/ui'
import { useRoute } from 'vue-router'

const ui = useUiStore()
const route = useRoute()

const titles: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/orders': 'Pedidos',
    '/products': 'Productos',
    '/inventory': 'Inventario',
    '/reports': 'Ventas',
    '/users': 'Clientes',
    '/settings': 'Ajustes',
}
</script>

<template>
    <header class="bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between shrink-0">
        <!-- Botón toggle sidebar + título -->
        <div class="flex items-center gap-4">
            <button
                class="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 flex items-center justify-center transition-colors"
                @click="ui.toggleSidebar()">
                <span class="text-stone-600 text-sm">☰</span>
            </button>
            <div>
                <h1 class="text-lg font-bold text-stone-800">
                    {{ titles[route.path] ?? 'Panel' }}
                </h1>
                <p class="text-xs text-stone-400">
                    {{ new Date().toLocaleDateString('es-MX', {
                        weekday: 'long', year: 'numeric', month: 'long', day:
                    'numeric' }) }}
                </p>
            </div>
        </div>

        <!-- Acciones -->
        <div class="flex items-center gap-3">
            <!-- Exportar -->
            <button
                class="flex items-center gap-2 px-4 py-2 text-sm text-stone-600 border border-stone-200 rounded-xl hover:bg-stone-50 transition-colors">
                <span>↓</span>
                <span class="hidden sm:inline">Exportar</span>
            </button>

            <!-- Notificaciones -->
            <button
                class="relative w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 flex items-center justify-center transition-colors">
                <span class="text-stone-600">🔔</span>
                <span class="absolute top-1.5 right-1.5 w-2 h-2 bg-orange-500 rounded-full"></span>
            </button>

            <!-- Modo oscuro -->
            <button
                class="w-9 h-9 rounded-xl bg-stone-100 hover:bg-stone-200 flex items-center justify-center transition-colors"
                @click="ui.toggleDark()">
                <span>{{ ui.isDark ? '☀️' : '🌙' }}</span>
            </button>

            <!-- Volver a la tienda -->
            <button
                class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors">
                <span>🏪</span>
                <span class="hidden sm:inline">Volver a la Tienda</span>
            </button>
        </div>
    </header>
</template>