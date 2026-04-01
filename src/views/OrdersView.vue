<script setup lang="ts">
import { ref, computed } from 'vue'
import type { OrderStatus } from '@/types/api.types'

const orders = ref([
  { id: 1, orderNumber: '#0041', status: 'pending' as OrderStatus, customerName: 'María López', customerPhone: '555-1234', isDelivery: true, deliveryAddress: 'Av. Reforma 123', total: 87.00, notes: 'Sin azúcar por favor', createdAt: '2024-01-15T14:32:00', updatedAt: '2024-01-15T14:32:00', items: [{ id: 1, quantity: 2, unitPrice: 32.00, subtotal: 64.00, notes: '', product: { id: 1, name: 'Caramel Macchiato', description: '', price: 32.00, imageUrl: null, isAvailable: true, stock: 10, createdAt: '', updatedAt: '', category: { id: 1, name: 'Bebidas', slug: 'bebidas', isActive: true } } }, { id: 2, quantity: 1, unitPrice: 23.00, subtotal: 23.00, notes: '', product: { id: 2, name: 'Croissant de Almendra', description: '', price: 23.00, imageUrl: null, isAvailable: true, stock: 5, createdAt: '', updatedAt: '', category: { id: 2, name: 'Comida', slug: 'comida', isActive: true } } }] },
  { id: 2, orderNumber: '#0040', status: 'preparing' as OrderStatus, customerName: 'Carlos Ruiz', customerPhone: '555-5678', isDelivery: false, deliveryAddress: null, total: 32.00, notes: '', createdAt: '2024-01-15T14:25:00', updatedAt: '2024-01-15T14:27:00', items: [{ id: 3, quantity: 1, unitPrice: 32.00, subtotal: 32.00, notes: 'Extra shot', product: { id: 1, name: 'Caramel Macchiato', description: '', price: 32.00, imageUrl: null, isAvailable: true, stock: 10, createdAt: '', updatedAt: '', category: { id: 1, name: 'Bebidas', slug: 'bebidas', isActive: true } } }] },
  { id: 3, orderNumber: '#0039', status: 'ready' as OrderStatus, customerName: 'Ana Martínez', customerPhone: '555-9012', isDelivery: false, deliveryAddress: null, total: 54.50, notes: '', createdAt: '2024-01-15T14:18:00', updatedAt: '2024-01-15T14:28:00', items: [{ id: 4, quantity: 2, unitPrice: 27.25, subtotal: 54.50, notes: '', product: { id: 3, name: 'Latte Cremoso', description: '', price: 27.25, imageUrl: null, isAvailable: true, stock: 8, createdAt: '', updatedAt: '', category: { id: 1, name: 'Bebidas', slug: 'bebidas', isActive: true } } }] },
  { id: 4, orderNumber: '#0038', status: 'delivered' as OrderStatus, customerName: 'Luis González', customerPhone: '555-3456', isDelivery: true, deliveryAddress: 'Calle Juárez 456', total: 112.00, notes: 'Tocar el timbre', createdAt: '2024-01-15T14:05:00', updatedAt: '2024-01-15T14:35:00', items: [{ id: 5, quantity: 4, unitPrice: 28.00, subtotal: 112.00, notes: '', product: { id: 4, name: 'Espresso Clásico', description: '', price: 28.00, imageUrl: null, isAvailable: true, stock: 15, createdAt: '', updatedAt: '', category: { id: 1, name: 'Bebidas', slug: 'bebidas', isActive: true } } }] },
  { id: 5, orderNumber: '#0037', status: 'cancelled' as OrderStatus, customerName: 'Sofia Herrera', customerPhone: '555-7890', isDelivery: false, deliveryAddress: null, total: 45.00, notes: '', createdAt: '2024-01-15T13:55:00', updatedAt: '2024-01-15T14:00:00', items: [{ id: 6, quantity: 2, unitPrice: 22.50, subtotal: 45.00, notes: '', product: { id: 5, name: 'Frappé Moka', description: '', price: 22.50, imageUrl: null, isAvailable: true, stock: 6, createdAt: '', updatedAt: '', category: { id: 1, name: 'Bebidas', slug: 'bebidas', isActive: true } } }] },
])

const activeFilter = ref<OrderStatus | 'all'>('all')
const searchQuery = ref('')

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

const selectedOrder = ref<typeof orders.value[0] | null>(null)

function openOrder(order: typeof orders.value[0]) { selectedOrder.value = order }
function closeModal() { selectedOrder.value = null }

function advanceStatus(id: number) {
  const order = orders.value.find(o => o.id === id)
  if (!order) return
  const next = nextStatus[order.status]
  if (next) {
    order.status = next
    order.updatedAt = new Date().toISOString()
  }
  if (selectedOrder.value?.id === id) selectedOrder.value = { ...order }
}

function cancelOrder(id: number) {
  const order = orders.value.find(o => o.id === id)
  if (order) order.status = 'cancelled'
  closeModal()
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })
}
</script>

<template>
  <div class="space-y-5">

    <div class="flex flex-col sm:flex-row gap-3">
      <div class="search-wrapper">
        <span class="search-icon">🔍</span>
        <input v-model="searchQuery" type="text" placeholder="Buscar por cliente o número de pedido..." class="search-input" />
      </div>
      <button class="btn btn--secondary">⇅ Ordenar</button>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="f in filters"
        :key="f.value"
        class="filter-btn"
        :class="activeFilter === f.value ? 'filter-btn--active' : 'filter-btn--inactive'"
        @click="activeFilter = f.value"
      >
        {{ f.label }}
        <span class="filter-count" :class="activeFilter === f.value ? 'filter-count--active' : 'filter-count--inactive'">
          {{ countByStatus[f.value] }}
        </span>
      </button>
    </div>

    <div v-if="filteredOrders.length === 0" class="empty-state">
      <p class="empty-state__icon">🔍</p>
      <p class="empty-state__title">No hay pedidos que coincidan</p>
      <p class="empty-state__sub">Intenta cambiar los filtros</p>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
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