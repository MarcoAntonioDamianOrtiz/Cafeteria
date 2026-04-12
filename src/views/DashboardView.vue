<script setup lang="ts">
import { ref, onMounted } from 'vue'
import api from '@/services/api'

const isLoading = ref(true)

const metrics = ref<{ label: string; value: string; change: string; icon: string; positive: boolean }[]>([])
const topProducts = ref<{ name: string; units: number; revenue: string; pct: number }[]>([])
const recentOrders = ref<{ id: string; customer: string; items: number; total: string; status: string; time: string }[]>([])
const hourlyData = ref<{ hour: string; value: number }[]>([])

const maxValue = ref(1)

async function fetchDashboard() {
  isLoading.value = true
  try {
    // TODO: reemplazar con el endpoint real cuando tu amigo lo comparta
    // Ejemplo: const { data } = await api.get('/dashboard/summary/')
    // metrics.value = data.metrics
    // topProducts.value = data.top_products
    // recentOrders.value = data.recent_orders
    // hourlyData.value = data.hourly_sales
  } catch (err) {
    console.error('Error al cargar el dashboard:', err)
  } finally {
    isLoading.value = false
  }
}

function barHeight(value: number) {
  return maxValue.value > 0 ? Math.round((value / maxValue.value) * 160) : 0
}

onMounted(() => {
  fetchDashboard()
})
</script>

<template>
  <div class="space-y-6">

    <!-- Cargando -->
    <div v-if="isLoading" class="space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div v-for="i in 4" :key="i" class="metric-card animate-pulse">
          <div class="h-4 bg-stone-100 rounded-full w-2/3 mb-3"></div>
          <div class="h-8 bg-stone-100 rounded-full w-1/2 mb-2"></div>
          <div class="h-3 bg-stone-100 rounded-full w-1/3"></div>
        </div>
      </div>
    </div>

    <!-- Sin datos -->
    <template v-else-if="metrics.length === 0">
      <div class="empty-state">
        <p class="empty-state__icon">📊</p>
        <p class="empty-state__title">Sin datos disponibles</p>
        <p class="empty-state__sub">Conecta el backend para ver el resumen del día</p>
      </div>
    </template>

    <!-- Contenido -->
    <template v-else>
      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div v-for="metric in metrics" :key="metric.label" class="metric-card">
          <div class="flex items-start justify-between mb-3">
            <p class="metric-card__label">{{ metric.label }}</p>
            <span class="text-xl">{{ metric.icon }}</span>
          </div>
          <p class="metric-card__value">{{ metric.value }}</p>
          <p :class="metric.positive ? 'metric-card__change--positive' : 'metric-card__change--negative'">
            ↗ {{ metric.change }}
          </p>
        </div>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div class="xl:col-span-2 card p-6">
          <div class="flex items-center justify-between mb-6">
            <h2 class="card__title">Ventas por Hora</h2>
            <span class="text-xs text-stone-400 bg-stone-100 px-3 py-1 rounded-full">Hoy</span>
          </div>
          <div v-if="hourlyData.length === 0" class="flex items-center justify-center h-44 text-stone-400 text-sm">
            Sin datos de ventas por hora
          </div>
          <div v-else class="flex items-end justify-between gap-2 h-44">
            <div v-for="item in hourlyData" :key="item.hour" class="flex-1 flex flex-col items-center gap-2">
              <span class="text-xs text-stone-400 font-medium">${{ (item.value / 1000).toFixed(1) }}k</span>
              <div class="w-full bg-orange-100 rounded-t-lg relative overflow-hidden group cursor-pointer"
                :style="{ height: barHeight(item.value) + 'px' }">
                <div class="absolute bottom-0 left-0 right-0 bg-orange-500 rounded-t-lg transition-all duration-500 group-hover:bg-orange-600"
                  :style="{ height: barHeight(item.value) + 'px' }"></div>
              </div>
              <span class="text-xs text-stone-400">{{ item.hour }}</span>
            </div>
          </div>
        </div>

        <div class="card p-6">
          <h2 class="card__title mb-5">Productos Más Vendidos</h2>
          <div v-if="topProducts.length === 0" class="flex items-center justify-center h-32 text-stone-400 text-sm">
            Sin datos de productos
          </div>
          <div v-else class="space-y-5">
            <div v-for="product in topProducts" :key="product.name" class="space-y-2">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-sm font-medium text-stone-700">{{ product.name }}</p>
                  <p class="text-xs text-stone-400">{{ product.units }} uds · {{ product.revenue }}</p>
                </div>
                <span class="text-sm font-bold text-orange-500">{{ product.pct }}%</span>
              </div>
              <div class="progress-track">
                <div class="progress-bar progress-bar--orange" :style="{ width: product.pct + '%' }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="card__header">
          <h2 class="card__title">Pedidos Recientes</h2>
          <RouterLink to="/orders" class="btn--link">Ver todos →</RouterLink>
        </div>
        <div v-if="recentOrders.length === 0" class="p-12 text-center text-stone-400 text-sm">
          No hay pedidos recientes
        </div>
        <div v-else class="table-wrapper">
          <table class="table">
            <thead>
              <tr class="table__head-row">
                <th class="table__th">Pedido</th>
                <th class="table__th">Cliente</th>
                <th class="table__th hidden sm:table-cell">Productos</th>
                <th class="table__th">Total</th>
                <th class="table__th">Estado</th>
                <th class="table__th hidden md:table-cell">Hora</th>
              </tr>
            </thead>
            <tbody class="table__divider">
              <tr v-for="order in recentOrders" :key="order.id" class="table__row">
                <td class="table__td"><span class="text-sm font-bold text-stone-800">{{ order.id }}</span></td>
                <td class="table__td">
                  <div class="flex items-center gap-3">
                    <div class="avatar avatar--sm avatar--orange">{{ order.customer.charAt(0) }}</div>
                    <span class="text-sm text-stone-700">{{ order.customer }}</span>
                  </div>
                </td>
                <td class="table__td hidden sm:table-cell">
                  <span class="text-sm text-stone-500">{{ order.items }} producto{{ order.items > 1 ? 's' : '' }}</span>
                </td>
                <td class="table__td"><span class="text-sm font-semibold text-stone-800">{{ order.total }}</span></td>
                <td class="table__td">
                  <span class="badge" :class="`badge--${order.status}`">
                    {{ { pending: 'Pendiente', preparing: 'Preparando', ready: 'Listo', delivered: 'Entregado', cancelled: 'Cancelado' }[order.status] }}
                  </span>
                </td>
                <td class="table__td hidden md:table-cell">
                  <span class="text-xs text-stone-400">{{ order.time }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

  </div>
</template>