<script setup lang="ts">
import { ref } from 'vue'

const metrics = ref([
  { label: 'Ventas Hoy',      value: '$1,240.50', change: '+12.8 vs ayer', icon: '💰', positive: true },
  { label: 'Pedidos Hoy',     value: '42',        change: '+10.5 vs ayer', icon: '🛍️', positive: true },
  { label: 'Clientes Nuevos', value: '35',        change: '+12% vs ayer',  icon: '👤', positive: true },
  { label: 'Ticket Promedio', value: '$29.54',    change: '+5% vs ayer',   icon: '📋', positive: true },
])

const topProducts = ref([
  { name: 'Caramel Macchiato',    units: 28, revenue: '$154.00', pct: 100 },
  { name: 'Latte Cremoso',        units: 22, revenue: '$104.50', pct: 79  },
  { name: 'Croissant de Almendra',units: 18, revenue: '$67.50',  pct: 64  },
  { name: 'Espresso Clásico',     units: 15, revenue: '$52.50',  pct: 54  },
])

const recentOrders = ref([
  { id: '#0041', customer: 'María López',   items: 3, total: '$87.00',  status: 'preparing', time: 'Hace 2 min'  },
  { id: '#0040', customer: 'Carlos Ruiz',   items: 1, total: '$32.00',  status: 'ready',      time: 'Hace 8 min'  },
  { id: '#0039', customer: 'Ana Martínez',  items: 2, total: '$54.50',  status: 'delivered',  time: 'Hace 15 min' },
  { id: '#0038', customer: 'Luis González', items: 4, total: '$112.00', status: 'delivered',  time: 'Hace 22 min' },
  { id: '#0037', customer: 'Sofia Herrera', items: 2, total: '$45.00',  status: 'cancelled',  time: 'Hace 30 min' },
])

const hourlyData = ref([
  { hour: '9am',  value: 320  },
  { hour: '10am', value: 430  },
  { hour: '11am', value: 590  },
  { hour: '12pm', value: 680  },
  { hour: '1pm',  value: 820  },
  { hour: '2pm',  value: 1050 },
  { hour: '3pm',  value: 1240 },
])

const maxValue = Math.max(...hourlyData.value.map(d => d.value))
function barHeight(value: number) {
  return Math.round((value / maxValue) * 160)
}
</script>

<template>
  <div class="space-y-6">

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
        <div class="flex items-end justify-between gap-2 h-44">
          <div v-for="item in hourlyData" :key="item.hour" class="flex-1 flex flex-col items-center gap-2">
            <span class="text-xs text-stone-400 font-medium">${{ (item.value / 1000).toFixed(1) }}k</span>
            <div
              class="w-full bg-orange-100 rounded-t-lg relative overflow-hidden group cursor-pointer"
              :style="{ height: barHeight(item.value) + 'px' }"
            >
              <div
                class="absolute bottom-0 left-0 right-0 bg-orange-500 rounded-t-lg transition-all duration-500 group-hover:bg-orange-600"
                :style="{ height: barHeight(item.value) + 'px' }"
              ></div>
            </div>
            <span class="text-xs text-stone-400">{{ item.hour }}</span>
          </div>
        </div>
      </div>

      <div class="card p-6">
        <h2 class="card__title mb-5">Productos Más Vendidos</h2>
        <div class="space-y-5">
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
      <div class="table-wrapper">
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
                  {{ { pending:'Pendiente', preparing:'Preparando', ready:'Listo', delivered:'Entregado', cancelled:'Cancelado' }[order.status] }}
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

  </div>
</template>