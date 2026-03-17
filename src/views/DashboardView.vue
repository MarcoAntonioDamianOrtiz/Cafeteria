<script setup lang="ts">
import { ref } from 'vue'

// Datos mock — los reemplazarás con llamadas reales a la API
const metrics = ref([
  { label: 'Ventas Hoy', value: '$1,240.50', change: '+12.8 vs ayer', icon: '💰', positive: true },
  { label: 'Pedidos Hoy', value: '42', change: '+10.5 vs ayer', icon: '🛍️', positive: true },
  { label: 'Clientes Nuevos', value: '35', change: '+12% vs ayer', icon: '👤', positive: true },
  { label: 'Ticket Promedio', value: '$29.54', change: '+5% vs ayer', icon: '📋', positive: true },
])

const topProducts = ref([
  { name: 'Caramel Macchiato', units: 28, revenue: '$154.00', pct: 100 },
  { name: 'Latte Cremoso', units: 22, revenue: '$104.50', pct: 79 },
  { name: 'Croissant de Almendra', units: 18, revenue: '$67.50', pct: 64 },
  { name: 'Espresso Clásico', units: 15, revenue: '$52.50', pct: 54 },
])

const recentOrders = ref([
  { id: '#0041', customer: 'María López', items: 3, total: '$87.00', status: 'preparing', time: 'Hace 2 min' },
  { id: '#0040', customer: 'Carlos Ruiz', items: 1, total: '$32.00', status: 'ready', time: 'Hace 8 min' },
  { id: '#0039', customer: 'Ana Martínez', items: 2, total: '$54.50', status: 'delivered', time: 'Hace 15 min' },
  { id: '#0038', customer: 'Luis González', items: 4, total: '$112.00', status: 'delivered', time: 'Hace 22 min' },
  { id: '#0037', customer: 'Sofia Herrera', items: 2, total: '$45.00', status: 'cancelled', time: 'Hace 30 min' },
])

const statusConfig: Record<string, { label: string; classes: string }> = {
  pending: { label: 'Pendiente', classes: 'bg-amber-100 text-amber-700' },
  preparing: { label: 'Preparando', classes: 'bg-blue-100 text-blue-700' },
  ready: { label: 'Listo', classes: 'bg-green-100 text-green-700' },
  delivered: { label: 'Entregado', classes: 'bg-stone-100 text-stone-600' },
  cancelled: { label: 'Cancelado', classes: 'bg-red-100 text-red-600' },
}

// Gráfica simple de ventas por hora con datos mock
const hourlyData = ref([
  { hour: '9am', value: 320 },
  { hour: '10am', value: 430 },
  { hour: '11am', value: 590 },
  { hour: '12pm', value: 680 },
  { hour: '1pm', value: 820 },
  { hour: '2pm', value: 1050 },
  { hour: '3pm', value: 1240 },
])

const maxValue = Math.max(...hourlyData.value.map(d => d.value))

function barHeight(value: number) {
  return Math.round((value / maxValue) * 160)
}
</script>

<template>
  <div class="space-y-6">

    <!-- Tarjetas de métricas -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <div v-for="metric in metrics" :key="metric.label"
        class="bg-white rounded-2xl p-5 border border-stone-100 shadow-sm hover:shadow-md transition-shadow">
        <div class="flex items-start justify-between mb-3">
          <p class="text-sm text-stone-500 font-medium">{{ metric.label }}</p>
          <span class="text-xl">{{ metric.icon }}</span>
        </div>
        <p class="text-3xl font-bold text-stone-800 mb-2">{{ metric.value }}</p>
        <p class="text-xs font-medium" :class="metric.positive ? 'text-green-600' : 'text-red-500'">
          ↗ {{ metric.change }}
        </p>
      </div>
    </div>

    <!-- Gráfica + Productos más vendidos -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">

      <!-- Gráfica de barras ventas por hora -->
      <div class="xl:col-span-2 bg-white rounded-2xl p-6 border border-stone-100 shadow-sm">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-base font-bold text-stone-800">Ventas por Hora</h2>
          <span class="text-xs text-stone-400 bg-stone-100 px-3 py-1 rounded-full">Hoy</span>
        </div>

        <!-- Barras -->
        <div class="flex items-end justify-between gap-2 h-44">
          <div v-for="item in hourlyData" :key="item.hour" class="flex-1 flex flex-col items-center gap-2">
            <span class="text-xs text-stone-400 font-medium">${{ (item.value / 1000).toFixed(1) }}k</span>
            <div class="w-full bg-orange-100 rounded-t-lg relative overflow-hidden group cursor-pointer"
              :style="{ height: barHeight(item.value) + 'px' }">
              <div
                class="absolute bottom-0 left-0 right-0 bg-orange-500 rounded-t-lg transition-all duration-500 group-hover:bg-orange-600"
                :style="{ height: barHeight(item.value) + 'px' }"></div>
            </div>
            <span class="text-xs text-stone-400">{{ item.hour }}</span>
          </div>
        </div>
      </div>

      <!-- Productos más vendidos -->
      <div class="bg-white rounded-2xl p-6 border border-stone-100 shadow-sm">
        <h2 class="text-base font-bold text-stone-800 mb-5">Productos Más Vendidos</h2>
        <div class="space-y-5">
          <div v-for="product in topProducts" :key="product.name" class="space-y-2">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-sm font-medium text-stone-700">{{ product.name }}</p>
                <p class="text-xs text-stone-400">{{ product.units }} uds · {{ product.revenue }}</p>
              </div>
              <span class="text-sm font-bold text-orange-500">{{ product.pct }}%</span>
            </div>
            <!-- Barra de progreso -->
            <div class="h-1.5 bg-stone-100 rounded-full overflow-hidden">
              <div class="h-full bg-orange-500 rounded-full transition-all duration-700"
                :style="{ width: product.pct + '%' }"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Pedidos recientes -->
    <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
      <div class="flex items-center justify-between px-6 py-4 border-b border-stone-100">
        <h2 class="text-base font-bold text-stone-800">Pedidos Recientes</h2>
        <RouterLink to="/orders" class="text-sm font-medium text-orange-500 hover:text-orange-600 transition-colors">
          Ver todos →
        </RouterLink>
      </div>

      <!-- Tabla -->
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="bg-stone-50 border-b border-stone-100">
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Pedido</th>
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Cliente</th>
              <th
                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden sm:table-cell">
                Productos</th>
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Total</th>
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Estado</th>
              <th
                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden md:table-cell">
                Hora</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-50">
            <tr v-for="order in recentOrders" :key="order.id"
              class="hover:bg-orange-50 transition-colors cursor-pointer">
              <td class="px-6 py-4">
                <span class="text-sm font-bold text-stone-800">{{ order.id }}</span>
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div
                    class="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-xs font-bold shrink-0">
                    {{ order.customer.charAt(0) }}
                  </div>
                  <span class="text-sm text-stone-700">{{ order.customer }}</span>
                </div>
              </td>
              <td class="px-6 py-4 hidden sm:table-cell">
                <span class="text-sm text-stone-500">{{ order.items }} producto{{ order.items > 1 ? 's' : '' }}</span>
              </td>
              <td class="px-6 py-4">
                <span class="text-sm font-semibold text-stone-800">{{ order.total }}</span>
              </td>
              <td class="px-6 py-4">
                <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium"
                  :class="statusConfig[order.status].classes">
                  {{ statusConfig[order.status].label }}
                </span>
              </td>
              <td class="px-6 py-4 hidden md:table-cell">
                <span class="text-xs text-stone-400">{{ order.time }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

  </div>
</template>