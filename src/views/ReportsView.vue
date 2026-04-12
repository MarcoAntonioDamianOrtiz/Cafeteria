<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import api from '@/services/api'

const selectedPeriod = ref<'today' | 'week' | 'month'>('today')
const isLoading = ref(true)

const periods = [
  { label: 'Hoy',    value: 'today' as const },
  { label: 'Semana', value: 'week'  as const },
  { label: 'Mes',    value: 'month' as const },
]

interface Metrics {
  totalSales: number
  totalOrders: number
  avgTicket: number
  newClients: number
  salesChange: number
  ordersChange: number
  ticketChange: number
  clientsChange: number
}

interface ChartItem { day: string; sales: number }
interface CategoryItem { name: string; pct: number; color: string }
interface TopProduct { name: string; units: number; revenue: number; pct: number }
interface Sale { id: string; customer: string; total: number; method: string; date: string }

const metrics = ref<Metrics | null>(null)
const weeklyData = ref<ChartItem[]>([])
const categoryData = ref<CategoryItem[]>([])
const topProducts = ref<TopProduct[]>([])
const recentSales = ref<Sale[]>([])

const maxWeekly = computed(() =>
  weeklyData.value.length > 0 ? Math.max(...weeklyData.value.map(d => d.sales)) : 1
)

function barHeight(value: number) {
  return Math.round((value / maxWeekly.value) * 140)
}

function formatCurrency(value: number) {
  return value.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })
}

const methodColors: Record<string, string> = {
  'Efectivo': 'bg-green-100 text-green-700',
  'Tarjeta':  'bg-blue-100 text-blue-700',
  'App':      'bg-orange-100 text-orange-700',
}

async function fetchReports() {
  isLoading.value = true
  try {
    // TODO: reemplazar con el endpoint real
    // const { data } = await api.get('/reportes/', { params: { period: selectedPeriod.value } })
    // metrics.value      = data.metrics
    // weeklyData.value   = data.weekly_data
    // categoryData.value = data.category_data
    // topProducts.value  = data.top_products
    // recentSales.value  = data.recent_sales
  } catch (err) {
    console.error('Error al cargar reportes:', err)
  } finally {
    isLoading.value = false
  }
}

watch(selectedPeriod, () => {
  fetchReports()
})

onMounted(() => {
  fetchReports()
})
</script>

<template>
  <div class="space-y-5">

    <!-- Selector de periodo -->
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div class="flex bg-white border border-stone-200 rounded-xl p-1 gap-1">
        <button
          v-for="p in periods" :key="p.value"
          class="px-5 py-2 text-sm font-semibold rounded-lg transition-all duration-200"
          :class="selectedPeriod === p.value ? 'bg-orange-500 text-white shadow-sm' : 'text-stone-500 hover:text-stone-700'"
          @click="selectedPeriod = p.value"
        >
          {{ p.label }}
        </button>
      </div>
    </div>

    <!-- Cargando -->
    <div v-if="isLoading" class="space-y-4">
      <div class="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div v-for="i in 4" :key="i" class="bg-white rounded-2xl p-5 border border-stone-100 animate-pulse space-y-3">
          <div class="h-3 bg-stone-100 rounded-full w-2/3"></div>
          <div class="h-8 bg-stone-100 rounded-full w-1/2"></div>
          <div class="h-3 bg-stone-100 rounded-full w-1/3"></div>
        </div>
      </div>
    </div>

    <!-- Sin datos -->
    <template v-else-if="!metrics">
      <div class="empty-state">
        <p class="empty-state__icon">📈</p>
        <p class="empty-state__title">Sin datos de reportes</p>
        <p class="empty-state__sub">Conecta el backend para ver las estadísticas de ventas</p>
      </div>
    </template>

    <!-- Contenido -->
    <template v-else>
      <!-- Métricas -->
      <div class="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl p-5 border border-stone-100 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <p class="text-xs font-semibold text-stone-400 uppercase tracking-wide">Ventas totales</p>
            <span class="text-lg">💰</span>
          </div>
          <p class="text-2xl font-black text-stone-800">{{ formatCurrency(metrics.totalSales) }}</p>
          <p class="text-xs text-green-600 font-medium mt-1">↗ +{{ metrics.salesChange }}% vs anterior</p>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-stone-100 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <p class="text-xs font-semibold text-stone-400 uppercase tracking-wide">Pedidos</p>
            <span class="text-lg">🛍️</span>
          </div>
          <p class="text-2xl font-black text-stone-800">{{ metrics.totalOrders }}</p>
          <p class="text-xs text-green-600 font-medium mt-1">↗ +{{ metrics.ordersChange }}% vs anterior</p>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-stone-100 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <p class="text-xs font-semibold text-stone-400 uppercase tracking-wide">Ticket promedio</p>
            <span class="text-lg">📋</span>
          </div>
          <p class="text-2xl font-black text-stone-800">{{ formatCurrency(metrics.avgTicket) }}</p>
          <p class="text-xs text-green-600 font-medium mt-1">↗ +{{ metrics.ticketChange }}% vs anterior</p>
        </div>
        <div class="bg-white rounded-2xl p-5 border border-stone-100 shadow-sm">
          <div class="flex items-center justify-between mb-3">
            <p class="text-xs font-semibold text-stone-400 uppercase tracking-wide">Clientes nuevos</p>
            <span class="text-lg">👤</span>
          </div>
          <p class="text-2xl font-black text-stone-800">{{ metrics.newClients }}</p>
          <p class="text-xs text-green-600 font-medium mt-1">↗ +{{ metrics.clientsChange }}% vs anterior</p>
        </div>
      </div>

      <!-- Gráfica + Categorías -->
      <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div class="xl:col-span-2 bg-white rounded-2xl p-6 border border-stone-100 shadow-sm">
          <h2 class="text-base font-bold text-stone-800 mb-6">Ventas por día</h2>
          <div v-if="weeklyData.length === 0" class="flex items-center justify-center h-40 text-stone-400 text-sm">
            Sin datos de ventas por día
          </div>
          <div v-else class="flex items-end justify-between gap-3 h-40">
            <div v-for="item in weeklyData" :key="item.day" class="flex-1 flex flex-col items-center gap-2">
              <span class="text-xs text-stone-400 font-medium">${{ (item.sales / 1000).toFixed(1) }}k</span>
              <div class="w-full rounded-t-xl overflow-hidden bg-orange-100 group cursor-pointer relative"
                :style="{ height: barHeight(item.sales) + 'px' }">
                <div class="absolute bottom-0 left-0 right-0 bg-orange-500 group-hover:bg-orange-600 rounded-t-xl transition-all duration-500"
                  :style="{ height: barHeight(item.sales) + 'px' }"></div>
              </div>
              <span class="text-xs font-semibold text-stone-500">{{ item.day }}</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-6 border border-stone-100 shadow-sm">
          <h2 class="text-base font-bold text-stone-800 mb-5">Por categoría</h2>
          <div v-if="categoryData.length === 0" class="flex items-center justify-center h-32 text-stone-400 text-sm">
            Sin datos de categorías
          </div>
          <div v-else class="space-y-5">
            <div v-for="cat in categoryData" :key="cat.name" class="space-y-2">
              <div class="flex items-center justify-between">
                <p class="text-sm font-medium text-stone-700">{{ cat.name }}</p>
                <span class="text-sm font-bold text-stone-800">{{ cat.pct }}%</span>
              </div>
              <div class="h-2 bg-stone-100 rounded-full overflow-hidden">
                <div class="h-full rounded-full transition-all duration-700" :class="cat.color"
                  :style="{ width: cat.pct + '%' }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Productos -->
      <div v-if="topProducts.length > 0" class="bg-white rounded-2xl p-6 border border-stone-100 shadow-sm">
        <h2 class="text-base font-bold text-stone-800 mb-5">Productos más vendidos</h2>
        <div class="space-y-4">
          <div v-for="(product, index) in topProducts" :key="product.name" class="flex items-center gap-4">
            <span class="w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0"
              :class="index === 0 ? 'bg-orange-500 text-white' : 'bg-stone-100 text-stone-500'">
              {{ index + 1 }}
            </span>
            <div class="flex-1 space-y-1.5">
              <div class="flex items-center justify-between">
                <p class="text-sm font-semibold text-stone-800">{{ product.name }}</p>
                <div class="flex items-center gap-4">
                  <span class="text-xs text-stone-400">{{ product.units }} uds</span>
                  <span class="text-sm font-bold text-stone-800">{{ formatCurrency(product.revenue) }}</span>
                </div>
              </div>
              <div class="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                <div class="h-full bg-orange-500 rounded-full transition-all duration-700"
                  :style="{ width: product.pct + '%' }"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Últimas ventas -->
      <div v-if="recentSales.length > 0" class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
        <div class="flex items-center justify-between px-6 py-4 border-b border-stone-100">
          <h2 class="text-base font-bold text-stone-800">Últimas ventas</h2>
          <RouterLink to="/orders" class="text-sm font-medium text-orange-500 hover:text-orange-600 transition-colors">
            Ver todas →
          </RouterLink>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-stone-50 border-b border-stone-100">
                <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Pedido</th>
                <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Cliente</th>
                <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden sm:table-cell">Método</th>
                <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden md:table-cell">Fecha</th>
                <th class="text-right text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Total</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-50">
              <tr v-for="sale in recentSales" :key="sale.id" class="hover:bg-orange-50/50 transition-colors">
                <td class="px-6 py-4"><span class="text-sm font-bold text-stone-800">{{ sale.id }}</span></td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-xs font-bold shrink-0">
                      {{ sale.customer.charAt(0) }}
                    </div>
                    <span class="text-sm text-stone-700">{{ sale.customer }}</span>
                  </div>
                </td>
                <td class="px-6 py-4 hidden sm:table-cell">
                  <span class="inline-flex px-2.5 py-1 rounded-full text-xs font-medium" :class="methodColors[sale.method] ?? 'bg-stone-100 text-stone-600'">
                    {{ sale.method }}
                  </span>
                </td>
                <td class="px-6 py-4 hidden md:table-cell">
                  <span class="text-xs text-stone-400">{{ sale.date }}</span>
                </td>
                <td class="px-6 py-4 text-right">
                  <span class="text-sm font-bold text-stone-800">{{ formatCurrency(sale.total) }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

  </div>
</template>