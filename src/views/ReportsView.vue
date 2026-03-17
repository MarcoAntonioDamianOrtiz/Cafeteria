<script setup lang="ts">
import { ref, computed } from 'vue'

const selectedPeriod = ref<'today' | 'week' | 'month'>('today')

const periods = [
    { label: 'Hoy', value: 'today' as const },
    { label: 'Semana', value: 'week' as const },
    { label: 'Mes', value: 'month' as const },
]

// Métricas por periodo (mock)
const metricsData = {
    today: {
        totalSales: 1240.50,
        totalOrders: 42,
        avgTicket: 29.54,
        newClients: 8,
        salesChange: 12.8,
        ordersChange: 10.5,
        ticketChange: 5.0,
        clientsChange: 14.0,
    },
    week: {
        totalSales: 8450.00,
        totalOrders: 284,
        avgTicket: 29.75,
        newClients: 35,
        salesChange: 8.2,
        ordersChange: 6.1,
        ticketChange: 2.3,
        clientsChange: 9.5,
    },
    month: {
        totalSales: 34200.00,
        totalOrders: 1156,
        avgTicket: 29.58,
        newClients: 142,
        salesChange: 15.4,
        ordersChange: 12.8,
        ticketChange: 3.1,
        clientsChange: 18.2,
    },
}

const metrics = computed(() => metricsData[selectedPeriod.value])

// Datos de la gráfica de barras por día
const weeklyData = ref([
    { day: 'Lun', sales: 1050 },
    { day: 'Mar', sales: 1340 },
    { day: 'Mié', sales: 980 },
    { day: 'Jue', sales: 1580 },
    { day: 'Vie', sales: 1920 },
    { day: 'Sáb', sales: 2100 },
    { day: 'Dom', sales: 1480 },
])

const maxWeekly = Math.max(...weeklyData.value.map(d => d.sales))

function barHeight(value: number) {
    return Math.round((value / maxWeekly) * 140)
}

// Productos más vendidos
const topProducts = ref([
    { name: 'Caramel Macchiato', units: 148, revenue: 4736.00, pct: 100 },
    { name: 'Latte Cremoso', units: 126, revenue: 3465.00, pct: 85 },
    { name: 'Frappé Moka', units: 98, revenue: 3724.00, pct: 66 },
    { name: 'Croissant de Almendra', units: 87, revenue: 2001.00, pct: 59 },
    { name: 'Espresso Clásico', units: 74, revenue: 1628.00, pct: 50 },
])

// Ventas por categoría
const categoryData = ref([
    { name: 'Bebidas Calientes', pct: 48, color: 'bg-orange-500' },
    { name: 'Bebidas Frías', pct: 31, color: 'bg-blue-400' },
    { name: 'Comida', pct: 21, color: 'bg-amber-400' },
])

// Pedidos recientes para el reporte
const recentSales = ref([
    { id: '#0041', customer: 'María López', total: 87.00, method: 'Efectivo', date: '15 ene, 14:32' },
    { id: '#0040', customer: 'Carlos Ruiz', total: 32.00, method: 'Tarjeta', date: '15 ene, 14:25' },
    { id: '#0039', customer: 'Ana Martínez', total: 54.50, method: 'App', date: '15 ene, 14:18' },
    { id: '#0038', customer: 'Luis González', total: 112.00, method: 'Tarjeta', date: '15 ene, 14:05' },
    { id: '#0036', customer: 'Diego Ramos', total: 29.00, method: 'Efectivo', date: '15 ene, 13:48' },
])

const methodColors: Record<string, string> = {
    'Efectivo': 'bg-green-100 text-green-700',
    'Tarjeta': 'bg-blue-100 text-blue-700',
    'App': 'bg-orange-100 text-orange-700',
}

function formatCurrency(value: number) {
    return value.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' })
}
</script>

<template>
    <div class="space-y-5">

        <!-- Selector de periodo -->
        <div class="flex items-center justify-between flex-wrap gap-3">
            <div class="flex bg-white border border-stone-200 rounded-xl p-1 gap-1">
                <button v-for="p in periods" :key="p.value"
                    class="px-5 py-2 text-sm font-semibold rounded-lg transition-all duration-200" :class="selectedPeriod === p.value
                        ? 'bg-orange-500 text-white shadow-sm'
                        : 'text-stone-500 hover:text-stone-700'" @click="selectedPeriod = p.value">
                    {{ p.label }}
                </button>
            </div>
            <button
                class="flex items-center gap-2 px-4 py-2.5 text-sm text-stone-600 bg-white border border-stone-200 rounded-xl hover:bg-stone-50 transition-colors">
                <span>↓</span> Exportar reporte
            </button>
        </div>

        <!-- Tarjetas de métricas -->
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

        <!-- Gráfica semanal + Categorías -->
        <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">

            <!-- Gráfica de barras -->
            <div class="xl:col-span-2 bg-white rounded-2xl p-6 border border-stone-100 shadow-sm">
                <div class="flex items-center justify-between mb-6">
                    <div>
                        <h2 class="text-base font-bold text-stone-800">Ventas por día</h2>
                        <p class="text-xs text-stone-400 mt-0.5">Últimos 7 días</p>
                    </div>
                </div>
                <div class="flex items-end justify-between gap-3 h-40">
                    <div v-for="item in weeklyData" :key="item.day" class="flex-1 flex flex-col items-center gap-2">
                        <span class="text-xs text-stone-400 font-medium">
                            ${{ (item.sales / 1000).toFixed(1) }}k
                        </span>
                        <div class="w-full rounded-t-xl overflow-hidden bg-orange-100 group cursor-pointer relative"
                            :style="{ height: barHeight(item.sales) + 'px' }">
                            <div class="absolute bottom-0 left-0 right-0 bg-orange-500 group-hover:bg-orange-600 rounded-t-xl transition-all duration-500"
                                :style="{ height: barHeight(item.sales) + 'px' }"></div>
                        </div>
                        <span class="text-xs font-semibold text-stone-500">{{ item.day }}</span>
                    </div>
                </div>
            </div>

            <!-- Ventas por categoría -->
            <div class="bg-white rounded-2xl p-6 border border-stone-100 shadow-sm">
                <h2 class="text-base font-bold text-stone-800 mb-5">Por categoría</h2>
                <div class="space-y-5">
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

                <!-- Leyenda -->
                <div class="mt-6 space-y-2">
                    <div v-for="cat in categoryData" :key="cat.name" class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full" :class="cat.color"></div>
                        <span class="text-xs text-stone-500">{{ cat.name }}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Productos más vendidos -->
        <div class="bg-white rounded-2xl p-6 border border-stone-100 shadow-sm">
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
                                <span class="text-sm font-bold text-stone-800">{{ formatCurrency(product.revenue)
                                    }}</span>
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
        <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <div class="flex items-center justify-between px-6 py-4 border-b border-stone-100">
                <h2 class="text-base font-bold text-stone-800">Últimas ventas</h2>
                <RouterLink to="/orders"
                    class="text-sm font-medium text-orange-500 hover:text-orange-600 transition-colors">
                    Ver todas →
                </RouterLink>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr class="bg-stone-50 border-b border-stone-100">
                            <th
                                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">
                                Pedido</th>
                            <th
                                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">
                                Cliente</th>
                            <th
                                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden sm:table-cell">
                                Método</th>
                            <th
                                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden md:table-cell">
                                Fecha</th>
                            <th
                                class="text-right text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">
                                Total</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-stone-50">
                        <tr v-for="sale in recentSales" :key="sale.id" class="hover:bg-orange-50/50 transition-colors">
                            <td class="px-6 py-4">
                                <span class="text-sm font-bold text-stone-800">{{ sale.id }}</span>
                            </td>
                            <td class="px-6 py-4">
                                <div class="flex items-center gap-3">
                                    <div
                                        class="w-7 h-7 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-xs font-bold shrink-0">
                                        {{ sale.customer.charAt(0) }}
                                    </div>
                                    <span class="text-sm text-stone-700">{{ sale.customer }}</span>
                                </div>
                            </td>
                            <td class="px-6 py-4 hidden sm:table-cell">
                                <span class="inline-flex px-2.5 py-1 rounded-full text-xs font-medium"
                                    :class="methodColors[sale.method]">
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

    </div>
</template>