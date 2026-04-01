<script setup lang="ts">
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { useRoute } from 'vue-router'

const ui = useUiStore()
const auth = useAuthStore()
const route = useRoute()

const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: '◈' },
    { name: 'Pedidos', path: '/orders', icon: '◎' },
    { name: 'Productos', path: '/products', icon: '❖' },
    { name: 'Inventario', path: '/inventory', icon: '▦' },
    { name: 'Ventas', path: '/reports', icon: '▲' },
    { name: 'Clientes', path: '/users', icon: '◉' },
    { name: 'Ajustes', path: '/settings', icon: '⚙' },
]

function isActive(path: string) {
    return route.path === path
}
</script>

<template>
    <aside class="fixed top-0 left-0 h-full bg-stone-900 text-white z-40 flex flex-col transition-all duration-300"
        :class="ui.sidebarOpen ? 'w-64' : 'w-16'">
        <!-- Logo -->
        <div class="flex items-center gap-3 px-4 py-5 border-b border-stone-700">
            <div
                class="w-9 h-9 rounded-xl bg-orange-500 flex items-center justify-center text-white font-bold text-lg shrink-0">
                ☕
            </div>
            <div v-if="ui.sidebarOpen" class="overflow-hidden">
                <p class="font-bold text-white leading-tight">Cafetería XD</p>
                <p class="text-xs text-orange-400">Administración</p>
            </div>
        </div>

        <!-- Navegación -->
        <nav class="flex-1 py-4 overflow-y-auto">
            <RouterLink v-for="item in navItems" :key="item.path" :to="item.path"
                class="flex items-center gap-3 px-4 py-3 mx-2 rounded-xl transition-all duration-200 group" :class="isActive(item.path)
                    ? 'bg-orange-500 text-white'
                    : 'text-stone-400 hover:bg-stone-800 hover:text-white'">
                <span class="text-lg shrink-0 w-6 text-center">{{ item.icon }}</span>
                <span v-if="ui.sidebarOpen" class="text-sm font-medium whitespace-nowrap overflow-hidden">
                    {{ item.name }}
                </span>
            </RouterLink>
        </nav>

        <!-- Usuario + logout — reemplaza el bloque completo al fondo del sidebar -->
        <div class="border-t border-stone-700 p-4">
            <div class="flex items-center gap-3">
                <div
                    class="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {{ auth.user?.displayName?.charAt(0)?.toUpperCase() ?? auth.user?.email?.charAt(0)?.toUpperCase() ??
                    'A' }}
                </div>
                <div v-if="ui.sidebarOpen" class="flex-1 overflow-hidden">
                    <p class="text-sm font-medium text-white truncate">{{ auth.user?.displayName ?? auth.user?.email ??
                        'Admin' }}</p>
                    <p class="text-xs text-stone-400 truncate">{{ auth.user?.email ?? '' }}</p>
                </div>
                <button v-if="ui.sidebarOpen" class="text-stone-400 hover:text-red-400 transition-colors text-sm"
                    title="Cerrar sesión" @click="auth.logout()">
                    ⏻
                </button>
            </div>
        </div>
    </aside>
</template>