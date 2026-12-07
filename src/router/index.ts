import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/',
      component: () => import('@/components/layout/TheLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        { path: '', redirect: '/dashboard' },
        { path: 'dashboard',  name: 'dashboard',      component: () => import('@/views/DashboardView.vue')   },
        { path: 'products',   name: 'products',        component: () => import('@/views/ProductsView.vue')    },
        { path: 'products/new',      name: 'products-new',  component: () => import('@/views/ProductFormView.vue'), meta: { requiresAdmin: true } },
        { path: 'products/:id/edit', name: 'products-edit', component: () => import('@/views/ProductFormView.vue'), meta: { requiresAdmin: true } },
        { path: 'orders',     name: 'orders',          component: () => import('@/views/OrdersView.vue')      },
        { path: 'orders/:id', name: 'orders-detail',   component: () => import('@/views/OrderDetailView.vue') },
        { path: 'inventory',  name: 'inventory',       component: () => import('@/views/InventoryView.vue')   },
        { path: 'reports',    name: 'reports',         component: () => import('@/views/ReportsView.vue')     },
        { path: 'users',      name: 'users',           component: () => import('@/views/UsersView.vue'),      meta: { requiresAdmin: true } },
        { path: 'settings',   name: 'settings',        component: () => import('@/views/SettingsView.vue')    },
        { path: 'payments', name: 'payments', component: () => import('@/views/PaymentsView.vue') },
        { path: 'help',     name: 'help',     component: () => import('@/views/HelpView.vue')     },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/dashboard' },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  // Espera a que Firebase confirme si hay sesión o no
  // Evita el flash de redirección a login al recargar la página
  if (!auth.isInitialized) {
    await new Promise<void>((resolve) => {
      const unwatch = setInterval(() => {
        if (auth.isInitialized) {
          clearInterval(unwatch)
          resolve()
        }
      }, 50)
    })
  }

  if (to.meta.requiresAuth !== false && !auth.isAuthenticated) return '/login'
  if (to.meta.requiresAuth === false && auth.isAuthenticated) return '/dashboard'
})

export default router