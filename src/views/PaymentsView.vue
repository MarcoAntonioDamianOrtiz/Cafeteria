<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { paymentsService, type Payment } from '@/services/payments.service'

const payments = ref<Payment[]>([])
const isLoading = ref(true)
const loadError = ref<string | null>(null)
const searchQuery = ref('')
const activeFilter = ref<'all' | 'completed' | 'pending' | 'failed'>('all')

const filters: { label: string; value: typeof activeFilter.value }[] = [
  { label: 'Todos',     value: 'all'       },
  { label: 'Completado', value: 'completed' },
  { label: 'Pendiente',  value: 'pending'   },
  { label: 'Fallido',    value: 'failed'    },
]

const methodLabels: Record<string, { label: string; icon: string; classes: string }> = {
  cash:   { label: 'Efectivo', icon: '💵', classes: 'bg-green-100 text-green-700' },
  card:   { label: 'Tarjeta',  icon: '💳', classes: 'bg-blue-100 text-blue-700'  },
  app:    { label: 'App',      icon: '📱', classes: 'bg-orange-100 text-orange-700' },
  online: { label: 'En línea', icon: '🌐', classes: 'bg-purple-100 text-purple-700' },
}

const statusConfig: Record<string, { label: string; classes: string }> = {
  completed: { label: 'Completado', classes: 'badge--ready'     },
  pending:   { label: 'Pendiente',  classes: 'badge--pending'   },
  failed:    { label: 'Fallido',    classes: 'badge--cancelled' },
}

const filteredPayments = computed(() =>
  payments.value.filter(p => {
    const matchFilter = activeFilter.value === 'all' || p.status === activeFilter.value
    const matchSearch =
      searchQuery.value === '' ||
      String(p.order).includes(searchQuery.value) ||
      String(p.id).includes(searchQuery.value)
    return matchFilter && matchSearch
  })
)

const totalMonto = computed(() =>
  filteredPayments.value
    .filter(p => p.status === 'completed')
    .reduce((acc, p) => acc + p.amount, 0)
)

const countByStatus = computed(() => ({
  all:       payments.value.length,
  completed: payments.value.filter(p => p.status === 'completed').length,
  pending:   payments.value.filter(p => p.status === 'pending').length,
  failed:    payments.value.filter(p => p.status === 'failed').length,
}))

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleString('es-MX', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

function getMethod(method: string) {
  return methodLabels[method] ?? { label: method, icon: '💰', classes: 'bg-stone-100 text-stone-600' }
}

function getStatus(status: string) {
  return statusConfig[status] ?? { label: status, classes: 'badge--delivered' }
}

async function fetchPayments() {
  isLoading.value = true
  loadError.value = null
  try {
    payments.value = await paymentsService.getMy()
  } catch (err) {
    console.error('Error al cargar pagos:', err)
    loadError.value = 'No se pudieron cargar los pagos. Verifica la conexión con el servidor.'
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchPayments()
})
</script>

<template>
  <div class="space-y-5">

    <!-- Barra superior -->
    <div class="flex flex-col sm:flex-row gap-3">
      <div class="search-wrapper">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Buscar por número de pago u orden..."
          class="search-input"
        />
      </div>
      <button class="btn btn--secondary px-5 py-2.5" @click="fetchPayments">
        ↺ Actualizar
      </button>
    </div>

    <!-- Error -->
    <div
      v-if="loadError"
      class="flex items-center gap-3 px-5 py-4 bg-red-50 border border-red-200 rounded-2xl"
    >
      <span class="text-red-500 text-xl">⚠️</span>
      <p class="text-sm text-red-600 font-medium">{{ loadError }}</p>
      <button
        class="ml-auto text-sm font-medium text-red-600 hover:text-red-800"
        @click="fetchPayments"
      >
        Reintentar
      </button>
    </div>

    <!-- Tarjetas de resumen -->
    <div v-if="!isLoading && !loadError" class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div class="metric-card">
        <div class="flex items-start justify-between mb-3">
          <p class="metric-card__label">Total cobrado</p>
          <span class="text-xl">💰</span>
        </div>
        <p class="metric-card__value">
          ${{ totalMonto.toLocaleString('es-MX', { minimumFractionDigits: 2 }) }}
        </p>
        <p class="text-xs text-stone-400 mt-1">Solo pagos completados</p>
      </div>
      <div class="metric-card">
        <div class="flex items-start justify-between mb-3">
          <p class="metric-card__label">Pagos completados</p>
          <span class="text-xl">✅</span>
        </div>
        <p class="metric-card__value">{{ countByStatus.completed }}</p>
        <p class="text-xs text-stone-400 mt-1">de {{ countByStatus.all }} totales</p>
      </div>
      <div class="metric-card">
        <div class="flex items-start justify-between mb-3">
          <p class="metric-card__label">Pendientes / Fallidos</p>
          <span class="text-xl">⚠️</span>
        </div>
        <p class="metric-card__value">
          {{ countByStatus.pending + countByStatus.failed }}
        </p>
        <p class="text-xs text-stone-400 mt-1">Requieren atención</p>
      </div>
    </div>

    <!-- Filtros -->
    <div class="flex flex-wrap gap-2">
      <button
        v-for="f in filters"
        :key="f.value"
        class="filter-btn"
        :class="activeFilter === f.value ? 'filter-btn--active' : 'filter-btn--inactive'"
        @click="activeFilter = f.value"
      >
        {{ f.label }}
        <span
          class="filter-count"
          :class="activeFilter === f.value ? 'filter-count--active' : 'filter-count--inactive'"
        >
          {{ countByStatus[f.value] }}
        </span>
      </button>
    </div>

    <!-- Skeleton cargando -->
    <div v-if="isLoading" class="card overflow-hidden animate-pulse">
      <div class="p-6 space-y-4">
        <div v-for="i in 5" :key="i" class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-xl bg-stone-100"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-stone-100 rounded-full w-1/3"></div>
            <div class="h-3 bg-stone-100 rounded-full w-1/4"></div>
          </div>
          <div class="h-4 bg-stone-100 rounded-full w-20"></div>
        </div>
      </div>
    </div>

    <!-- Sin datos -->
    <div
      v-else-if="filteredPayments.length === 0 && !loadError"
      class="empty-state"
    >
      <p class="empty-state__icon">💳</p>
      <p class="empty-state__title">
        {{ payments.length === 0 ? 'No hay pagos registrados' : 'No hay pagos que coincidan' }}
      </p>
      <p class="empty-state__sub">
        {{ payments.length === 0
          ? 'Los pagos aparecerán aquí cuando se procesen pedidos'
          : 'Intenta cambiar los filtros o la búsqueda' }}
      </p>
    </div>

    <!-- Tabla de pagos -->
    <div v-else-if="!isLoading" class="card overflow-hidden">
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr class="table__head-row">
              <th class="table__th"># Pago</th>
              <th class="table__th">Orden</th>
              <th class="table__th">Método</th>
              <th class="table__th">Monto</th>
              <th class="table__th">Estado</th>
              <th class="table__th hidden md:table-cell">Fecha</th>
            </tr>
          </thead>
          <tbody class="table__divider">
            <tr
              v-for="payment in filteredPayments"
              :key="payment.id"
              class="table__row"
            >
              <!-- ID pago -->
              <td class="table__td">
                <span class="text-sm font-bold text-stone-800">#{{ payment.id }}</span>
              </td>

              <!-- Orden relacionada -->
              <td class="table__td">
                <span class="text-sm text-stone-600">Orden #{{ payment.order }}</span>
              </td>

              <!-- Método de pago -->
              <td class="table__td">
                <span
                  class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-semibold"
                  :class="getMethod(payment.method).classes"
                >
                  {{ getMethod(payment.method).icon }}
                  {{ getMethod(payment.method).label }}
                </span>
              </td>

              <!-- Monto -->
              <td class="table__td">
                <span class="text-sm font-bold text-stone-800">
                  ${{ payment.amount.toLocaleString('es-MX', { minimumFractionDigits: 2 }) }}
                </span>
              </td>

              <!-- Estado -->
              <td class="table__td">
                <span class="badge" :class="getStatus(payment.status).classes">
                  {{ getStatus(payment.status).label }}
                </span>
              </td>

              <!-- Fecha -->
              <td class="table__td hidden md:table-cell">
                <span class="text-xs text-stone-400">{{ formatDate(payment.createdAt) }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Total al pie de la tabla -->
      <div class="flex items-center justify-between px-6 py-4 bg-stone-50 border-t border-stone-100">
        <span class="text-sm text-stone-500">
          Mostrando {{ filteredPayments.length }} pago{{ filteredPayments.length !== 1 ? 's' : '' }}
        </span>
        <div class="text-right">
          <p class="text-xs text-stone-400">Total filtrado (completados)</p>
          <p class="text-lg font-black text-stone-800">
            ${{ filteredPayments
              .filter(p => p.status === 'completed')
              .reduce((a, p) => a + p.amount, 0)
              .toLocaleString('es-MX', { minimumFractionDigits: 2 }) }}
          </p>
        </div>
      </div>
    </div>

  </div>
</template>