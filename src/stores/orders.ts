import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { ordersService } from '@/services/orders.service'
import type { Order } from '@/types/order.types'
import type { OrderStatus } from '@/types/api.types'

export const useOrdersStore = defineStore('orders', () => {
  const orders = ref<Order[]>([])
  const isLoading = ref(false)
  const selectedOrder = ref<Order | null>(null)

  // Pedidos filtrados por estado (se calculan automáticamente)
  const pendingOrders = computed(() =>
    orders.value.filter((o) => o.status === 'pending'),
  )
  const preparingOrders = computed(() =>
    orders.value.filter((o) => o.status === 'preparing'),
  )
  const readyOrders = computed(() =>
    orders.value.filter((o) => o.status === 'ready'),
  )

  async function fetchOrders(params?: { status?: OrderStatus; date?: string }) {
    isLoading.value = true
    try {
      const res = await ordersService.getAll(params)
      orders.value = res.results
    } finally {
      isLoading.value = false
    }
  }

  async function updateStatus(id: number, status: OrderStatus) {
    const updated = await ordersService.updateStatus(id, status)
    // Actualiza solo el pedido que cambió, sin recargar toda la lista
    const idx = orders.value.findIndex((o) => o.id === id)
    if (idx !== -1) orders.value[idx] = updated
    if (selectedOrder.value?.id === id) selectedOrder.value = updated
  }

  // Esta función la llama el WebSocket cuando llega un pedido nuevo
  // o cuando un pedido existente cambia de estado desde la app Flutter
  function handleRealtimeOrder(order: Order) {
    const idx = orders.value.findIndex((o) => o.id === order.id)
    if (idx !== -1) {
      orders.value[idx] = order   // actualiza existente
    } else {
      orders.value.unshift(order) // agrega nuevo al inicio
    }
  }

  return {
    orders,
    isLoading,
    selectedOrder,
    pendingOrders,
    preparingOrders,
    readyOrders,
    fetchOrders,
    updateStatus,
    handleRealtimeOrder,
  }
})