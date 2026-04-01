<script setup lang="ts">
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'
import { useRoute } from 'vue-router'

const ui = useUiStore()
const auth = useAuthStore()
const route = useRoute()

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: '◈' },
  { name: 'Pedidos',   path: '/orders',    icon: '◎' },
  { name: 'Productos', path: '/products',  icon: '❖' },
  { name: 'Inventario',path: '/inventory', icon: '▦' },
  { name: 'Ventas',    path: '/reports',   icon: '▲' },
  { name: 'Clientes',  path: '/users',     icon: '◉' },
  { name: 'Ajustes',   path: '/settings',  icon: '⚙' },
]

function isActive(path: string) {
  return route.path === path
}
</script>

<template>
  <aside
    class="sidebar"
    :class="ui.sidebarOpen ? 'sidebar--open' : 'sidebar--collapsed'"
  >
    <div class="sidebar__logo">
      <div class="sidebar__logo-icon">☕</div>
      <div v-if="ui.sidebarOpen" class="overflow-hidden">
        <p class="sidebar__logo-name">Cafetería XD</p>
        <p class="sidebar__logo-sub">Administración</p>
      </div>
    </div>

    <nav class="sidebar__nav">
      <RouterLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        class="sidebar__nav-link"
        :class="isActive(item.path)
          ? 'sidebar__nav-link--active'
          : 'sidebar__nav-link--inactive'"
      >
        <span class="sidebar__nav-icon">{{ item.icon }}</span>
        <span v-if="ui.sidebarOpen" class="sidebar__nav-label">{{ item.name }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar__footer">
      <div class="sidebar__user">
        <div class="sidebar__avatar">
          {{ auth.user?.displayName?.charAt(0)?.toUpperCase()
            ?? auth.user?.email?.charAt(0)?.toUpperCase()
            ?? 'A' }}
        </div>
        <div v-if="ui.sidebarOpen" class="flex-1 overflow-hidden">
          <p class="sidebar__user-name">
            {{ auth.user?.displayName ?? auth.user?.email ?? 'Admin' }}
          </p>
          <p class="sidebar__user-email">{{ auth.user?.email ?? '' }}</p>
        </div>
        <button
          v-if="ui.sidebarOpen"
          class="sidebar__logout-btn"
          title="Cerrar sesión"
          @click="auth.logout()"
        >
          ⏻
        </button>
      </div>
    </div>
  </aside>
</template>