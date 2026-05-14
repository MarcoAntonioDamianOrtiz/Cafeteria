<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ordersService } from '@/services/orders.service'
import type { OrderStatus } from '@/types/api.types'

interface OrderItem {
  id: number
  quantity: number
  unitPrice: number
  subtotal: number
  notes: string
  product: { id: number; name: string }
}

interface Order {
  id: number
  orderNumber: string
  status: OrderStatus
  customerName: string
  customerPhone: string
  isDelivery: boolean
  deliveryAddress: string | null
  total: number
  notes: string
  createdAt: string
  updatedAt: string
  items: OrderItem[]
}

const orders = ref<Order[]>([])
const isLoading = ref(true)
const loadError = ref<string | null>(null)
const activeFilter = ref<OrderStatus | 'all'>('all')
const searchQuery = ref('')
const selectedOrder = ref<Order | null>(null)

const filters: { label: string; value: OrderStatus | 'all' }[] = [
  { label: 'Todos',      value: 'all'       },
  { label: 'Pendientes', value: 'pending'   },
  { label: 'Preparando', value: 'preparing' },
  { label: 'Listos',     value: 'ready'     },
  { label: 'Entregados', value: 'delivered' },
  { label: 'Cancelados', value: 'cancelled' },
]

const statusLabel: Record<string, string> = {
  pending: 'Pendiente', preparing: 'Preparando',
  ready: 'Listo', delivered: 'Entregado', cancelled: 'Cancelado',
}

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
  pending: 'preparing', preparing: 'ready', ready: 'delivered',
}

const nextStatusLabel: Partial<Record<OrderStatus, string>> = {
  pending: 'Aceptar', preparing: 'Listo', ready: 'Entregado',
}

const filteredOrders = computed(() =>
  orders.value.filter(o => {
    const matchesFilter = activeFilter.value === 'all' || o.status === activeFilter.value
    const matchesSearch = searchQuery.value === '' ||
      o.customerName.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      o.orderNumber.toLowerCase().includes(searchQuery.value.toLowerCase())
    return matchesFilter && matchesSearch
  })
)

const countByStatus = computed(() => ({
  all:       orders.value.length,
  pending:   orders.value.filter(o => o.status === 'pending').length,
  preparing: orders.value.filter(o => o.status === 'preparing').length,
  ready:     orders.value.filter(o => o.status === 'ready').length,
  delivered: orders.value.filter(o => o.status === 'delivered').length,
  cancelled: orders.value.filter(o => o.status === 'cancelled').length,
}))

async function fetchOrders() {
  isLoading.value = true
  loadError.value = null
  try {
    orders.value = await ordersService.getAll(
      activeFilter.value !== 'all' ? { status: activeFilter.value } : undefined
    )
  } catch (err) {
    console.error('Error al cargar pedidos:', err)
    loadError.value = 'No se pudieron cargar los pedidos. Verifica la conexión con el servidor.'
  } finally {
    isLoading.value = false
  }
}

async function advanceStatus(id: number) {
  const order = orders.value.find(o => o.id === id)
  if (!order) return
  const next = nextStatus[order.status]
  if (!next) return
  try {
    const updated = await ordersService.updateStatus(id, next)
    const idx = orders.value.findIndex(o => o.id === id)
    if (idx !== -1) orders.value[idx] = updated
    if (selectedOrder.value?.id === id) selectedOrder.value = { ...updated }
  } catch (err) {
    console.error('Error al actualizar estado:', err)
  }
}

async function cancelOrder(id: number) {
  try {
    await ordersService.cancel(id)
    const order = orders.value.find(o => o.id === id)
    if (order) order.status = 'cancelled'
    closeModal()
  } catch (err) {
    console.error('Error al cancelar pedido:', err)
  }
}

function openOrder(order: Order) { selectedOrder.value = order }
function closeModal() { selectedOrder.value = null }

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
}

onMounted(() => {
  fetchOrders()
})
</script>

<template>
  <div class="space-y-5">

    <div class="flex flex-col sm:flex-row gap-3">
      <div class="search-wrapper">
        <span class="search-icon">🔍</span>
        <input v-model="searchQuery" type="text" placeholder="Buscar por cliente o número de pedido..." class="search-input" />
      </div>
      <button class="btn btn--secondary" @click="fetchOrders">↺ Actualizar</button>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="f in filters"
        :key="f.value"
        class="filter-btn"
        :class="activeFilter === f.value ? 'filter-btn--active' : 'filter-btn--inactive'"
        @click="activeFilter = f.value; fetchOrders()"
      >
        {{ f.label }}
        <span class="filter-count" :class="activeFilter === f.value ? 'filter-count--active' : 'filter-count--inactive'">
          {{ countByStatus[f.value] }}
        </span>
      </button>
    </div>

    <!-- Error -->
    <div v-if="loadError" class="flex items-center gap-3 px-5 py-4 bg-red-50 border border-red-200 rounded-2xl">
      <span class="text-red-500 text-xl">⚠️</span>
      <p class="text-sm text-red-600 font-medium">{{ loadError }}</p>
      <button class="ml-auto text-sm font-medium text-red-600 hover:text-red-800" @click="fetchOrders">Reintentar</button>
    </div>

    <!-- Cargando -->
    <div v-if="isLoading" class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      <div v-for="i in 6" :key="i" class="card p-5 animate-pulse space-y-3">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-stone-100"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-stone-100 rounded-full w-2/3"></div>
            <div class="h-3 bg-stone-100 rounded-full w-1/3"></div>
          </div>
        </div>
        <div class="h-3 bg-stone-100 rounded-full"></div>
        <div class="h-3 bg-stone-100 rounded-full w-3/4"></div>
      </div>
    </div>

    <!-- Sin pedidos -->
    <div v-else-if="filteredOrders.length === 0 && !loadError" class="empty-state">
      <p class="empty-state__icon">🛍️</p>
      <p class="empty-state__title">
        {{ orders.length === 0 ? 'No hay pedidos' : 'No hay pedidos que coincidan' }}
      </p>
      <p class="empty-state__sub">
        {{ orders.length === 0 ? 'Los pedidos aparecerán aquí cuando lleguen' : 'Intenta cambiar los filtros' }}
      </p>
    </div>

    <!-- Tarjetas de pedidos -->
    <div v-else-if="!isLoading" class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      <div
        v-for="order in filteredOrders"
        :key="order.id"
        class="card hover:shadow-md hover:border-orange-200 transition-all duration-200 cursor-pointer overflow-hidden"
        @click="openOrder(order)"
      >
        <div class="flex items-center justify-between px-5 pt-5 pb-3">
          <div class="flex items-center gap-3">
            <div class="avatar avatar--md avatar--orange">{{ order.customerName.charAt(0) }}</div>
            <div>
              <p class="text-sm font-bold text-stone-800">{{ order.customerName }}</p>
              <p class="text-xs text-stone-400">{{ order.orderNumber }}</p>
            </div>
          </div>
          <span class="badge" :class="`badge--${order.status}`">
            <span class="status-dot mr-1" :class="`status-dot--${order.status}`"></span>
            {{ statusLabel[order.status] }}
          </span>
        </div>

        <div class="px-5 py-3 border-t border-stone-50">
          <div v-for="item in order.items" :key="item.id" class="flex items-center justify-between py-1">
            <div class="flex items-center gap-2">
              <span class="avatar avatar--sm avatar--orange">{{ item.quantity }}</span>
              <span class="text-sm text-stone-700">{{ item.product.name }}</span>
            </div>
            <span class="text-sm text-stone-500">${{ item.subtotal.toFixed(2) }}</span>
          </div>
          <p v-if="order.notes" class="text-xs text-stone-400 mt-2 italic">📝 {{ order.notes }}</p>
        </div>

        <div class="flex items-center justify-between px-5 py-3 bg-stone-50 border-t border-stone-100">
          <div class="flex items-center gap-3 text-xs text-stone-400">
            <span>{{ order.isDelivery ? '🛵 Domicilio' : '🏪 Local' }}</span>
            <span>🕐 {{ formatTime(order.createdAt) }}</span>
          </div>
          <span class="text-base font-bold text-stone-800">${{ order.total.toFixed(2) }}</span>
        </div>

        <div v-if="nextStatus[order.status]" class="px-5 pb-4 pt-2" @click.stop>
          <button class="btn btn--primary w-full py-2" @click="advanceStatus(order.id)">
            {{ nextStatusLabel[order.status] }} pedido
          </button>
        </div>
      </div>
    </div>

    <!-- Modal detalle -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="selectedOrder" class="modal-backdrop" @click.self="closeModal">
          <Transition name="slide-up">
            <div v-if="selectedOrder" class="modal">
              <div class="modal__header">
                <div>
                  <h3 class="modal__title">{{ selectedOrder.orderNumber }}</h3>
                  <p class="text-xs text-stone-400">{{ formatDate(selectedOrder.createdAt) }} · {{ formatTime(selectedOrder.createdAt) }}</p>
                </div>
                <button class="modal__close" @click="closeModal">✕</button>
              </div>

              <div class="px-6 py-4 bg-orange-50 border-b border-orange-100">
                <div class="flex items-center gap-3">
                  <div class="avatar avatar--lg avatar--orange">{{ selectedOrder.customerName.charAt(0) }}</div>
                  <div>
                    <p class="font-semibold text-stone-800">{{ selectedOrder.customerName }}</p>
                    <p class="text-sm text-stone-500">{{ selectedOrder.customerPhone }}</p>
                  </div>
                  <span class="ml-auto badge" :class="`badge--${selectedOrder.status}`">
                    <span class="status-dot mr-1" :class="`status-dot--${selectedOrder.status}`"></span>
                    {{ statusLabel[selectedOrder.status] }}
                  </span>
                </div>
                <div class="mt-3 flex items-start gap-2 text-sm text-stone-600">
                  <span>{{ selectedOrder.isDelivery ? '🛵' : '🏪' }}</span>
                  <span>{{ selectedOrder.isDelivery && selectedOrder.deliveryAddress ? selectedOrder.deliveryAddress : 'Consumo en local' }}</span>
                </div>
              </div>

              <div class="px-6 py-4 space-y-3 max-h-52 overflow-y-auto">
                <div v-for="item in selectedOrder.items" :key="item.id" class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <span class="avatar avatar--sm avatar--orange">{{ item.quantity }}</span>
                    <div>
                      <p class="text-sm font-medium text-stone-700">{{ item.product.name }}</p>
                      <p v-if="item.notes" class="text-xs text-stone-400 italic">{{ item.notes }}</p>
                    </div>
                  </div>
                  <span class="text-sm font-semibold text-stone-700">${{ item.subtotal.toFixed(2) }}</span>
                </div>
              </div>

              <div class="px-6 py-4 border-t border-stone-100 space-y-3">
                <p v-if="selectedOrder.notes" class="text-sm text-stone-500 italic bg-amber-50 px-3 py-2 rounded-xl">
                  📝 {{ selectedOrder.notes }}
                </p>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-stone-500">Total del pedido</span>
                  <span class="text-xl font-bold text-stone-800">${{ selectedOrder.total.toFixed(2) }}</span>
                </div>
              </div>

              <div class="modal__footer">
                <button v-if="nextStatus[selectedOrder.status]" class="btn btn--primary flex-1 py-3" @click="advanceStatus(selectedOrder.id)">
                  {{ nextStatusLabel[selectedOrder.status] }} pedido
                </button>
                <button v-if="selectedOrder.status === 'pending' || selectedOrder.status === 'preparing'" class="btn btn--danger flex-1 py-3" @click="cancelOrder(selectedOrder.id)">
                  Cancelar
                </button>
                <button v-if="!nextStatus[selectedOrder.status]" class="btn btn--secondary flex-1 py-3" @click="closeModal">
                  Cerrar
                </button>
              </div>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>