<script setup lang="ts">
import { ref, computed } from 'vue'
import type { OrderStatus } from '@/types/api.types'

// Datos mock — reemplazar con ordersStore.fetchOrders() cuando tengas el backend
const orders = ref([
    {
        id: 1, orderNumber: '#0041', status: 'pending' as OrderStatus,
        customerName: 'María López', customerPhone: '555-1234',
        isDelivery: true, deliveryAddress: 'Av. Reforma 123',
        total: 87.00, notes: 'Sin azúcar por favor',
        createdAt: '2024-01-15T14:32:00', updatedAt: '2024-01-15T14:32:00',
        items: [
            { id: 1, quantity: 2, unitPrice: 32.00, subtotal: 64.00, notes: '', product: { id: 1, name: 'Caramel Macchiato', description: '', price: 32.00, imageUrl: null, isAvailable: true, stock: 10, createdAt: '', updatedAt: '', category: { id: 1, name: 'Bebidas', slug: 'bebidas', isActive: true } } },
            { id: 2, quantity: 1, unitPrice: 23.00, subtotal: 23.00, notes: '', product: { id: 2, name: 'Croissant de Almendra', description: '', price: 23.00, imageUrl: null, isAvailable: true, stock: 5, createdAt: '', updatedAt: '', category: { id: 2, name: 'Comida', slug: 'comida', isActive: true } } },
        ],
    },
    {
        id: 2, orderNumber: '#0040', status: 'preparing' as OrderStatus,
        customerName: 'Carlos Ruiz', customerPhone: '555-5678',
        isDelivery: false, deliveryAddress: null,
        total: 32.00, notes: '',
        createdAt: '2024-01-15T14:25:00', updatedAt: '2024-01-15T14:27:00',
        items: [
            { id: 3, quantity: 1, unitPrice: 32.00, subtotal: 32.00, notes: 'Extra shot', product: { id: 1, name: 'Caramel Macchiato', description: '', price: 32.00, imageUrl: null, isAvailable: true, stock: 10, createdAt: '', updatedAt: '', category: { id: 1, name: 'Bebidas', slug: 'bebidas', isActive: true } } },
        ],
    },
    {
        id: 3, orderNumber: '#0039', status: 'ready' as OrderStatus,
        customerName: 'Ana Martínez', customerPhone: '555-9012',
        isDelivery: false, deliveryAddress: null,
        total: 54.50, notes: '',
        createdAt: '2024-01-15T14:18:00', updatedAt: '2024-01-15T14:28:00',
        items: [
            { id: 4, quantity: 2, unitPrice: 27.25, subtotal: 54.50, notes: '', product: { id: 3, name: 'Latte Cremoso', description: '', price: 27.25, imageUrl: null, isAvailable: true, stock: 8, createdAt: '', updatedAt: '', category: { id: 1, name: 'Bebidas', slug: 'bebidas', isActive: true } } },
        ],
    },
    {
        id: 4, orderNumber: '#0038', status: 'delivered' as OrderStatus,
        customerName: 'Luis González', customerPhone: '555-3456',
        isDelivery: true, deliveryAddress: 'Calle Juárez 456',
        total: 112.00, notes: 'Tocar el timbre',
        createdAt: '2024-01-15T14:05:00', updatedAt: '2024-01-15T14:35:00',
        items: [
            { id: 5, quantity: 4, unitPrice: 28.00, subtotal: 112.00, notes: '', product: { id: 4, name: 'Espresso Clásico', description: '', price: 28.00, imageUrl: null, isAvailable: true, stock: 15, createdAt: '', updatedAt: '', category: { id: 1, name: 'Bebidas', slug: 'bebidas', isActive: true } } },
        ],
    },
    {
        id: 5, orderNumber: '#0037', status: 'cancelled' as OrderStatus,
        customerName: 'Sofia Herrera', customerPhone: '555-7890',
        isDelivery: false, deliveryAddress: null,
        total: 45.00, notes: '',
        createdAt: '2024-01-15T13:55:00', updatedAt: '2024-01-15T14:00:00',
        items: [
            { id: 6, quantity: 2, unitPrice: 22.50, subtotal: 45.00, notes: '', product: { id: 5, name: 'Frappé Moka', description: '', price: 22.50, imageUrl: null, isAvailable: true, stock: 6, createdAt: '', updatedAt: '', category: { id: 1, name: 'Bebidas', slug: 'bebidas', isActive: true } } },
        ],
    },
])

// Filtros
const activeFilter = ref<OrderStatus | 'all'>('all')
const searchQuery = ref('')

const filters: { label: string; value: OrderStatus | 'all'; color: string }[] = [
    { label: 'Todos', value: 'all', color: 'bg-stone-100 text-stone-600' },
    { label: 'Pendientes', value: 'pending', color: 'bg-amber-100 text-amber-700' },
    { label: 'Preparando', value: 'preparing', color: 'bg-blue-100 text-blue-700' },
    { label: 'Listos', value: 'ready', color: 'bg-green-100 text-green-700' },
    { label: 'Entregados', value: 'delivered', color: 'bg-stone-100 text-stone-500' },
    { label: 'Cancelados', value: 'cancelled', color: 'bg-red-100 text-red-600' },
]

const statusConfig: Record<OrderStatus, { label: string; classes: string; dot: string }> = {
    pending: { label: 'Pendiente', classes: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
    preparing: { label: 'Preparando', classes: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
    ready: { label: 'Listo', classes: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
    delivered: { label: 'Entregado', classes: 'bg-stone-100 text-stone-500', dot: 'bg-stone-400' },
    cancelled: { label: 'Cancelado', classes: 'bg-red-100 text-red-600', dot: 'bg-red-500' },
}

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
    pending: 'preparing',
    preparing: 'ready',
    ready: 'delivered',
}

const nextStatusLabel: Partial<Record<OrderStatus, string>> = {
    pending: 'Aceptar',
    preparing: 'Listo',
    ready: 'Entregado',
}

const filteredOrders = computed(() => {
    return orders.value.filter((o) => {
        const matchesFilter = activeFilter.value === 'all' || o.status === activeFilter.value
        const matchesSearch =
            searchQuery.value === '' ||
            o.customerName.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
            o.orderNumber.toLowerCase().includes(searchQuery.value.toLowerCase())
        return matchesFilter && matchesSearch
    })
})

const countByStatus = computed(() => {
    return {
        all: orders.value.length,
        pending: orders.value.filter(o => o.status === 'pending').length,
        preparing: orders.value.filter(o => o.status === 'preparing').length,
        ready: orders.value.filter(o => o.status === 'ready').length,
        delivered: orders.value.filter(o => o.status === 'delivered').length,
        cancelled: orders.value.filter(o => o.status === 'cancelled').length,
    }
})

// Modal detalle
const selectedOrder = ref<typeof orders.value[0] | null>(null)

function openOrder(order: typeof orders.value[0]) {
    selectedOrder.value = order
}

function closeModal() {
    selectedOrder.value = null
}

// Cambiar estado
function advanceStatus(id: number) {
    const order = orders.value.find(o => o.id === id)
    if (!order) return
    const next = nextStatus[order.status]
    if (next) {
        order.status = next
        order.updatedAt = new Date().toISOString()
        // Cuando tengas backend: ordersStore.updateStatus(id, next)
    }
    if (selectedOrder.value?.id === id) {
        selectedOrder.value = { ...order }
    }
}

function cancelOrder(id: number) {
    const order = orders.value.find(o => o.id === id)
    if (!order) return
    order.status = 'cancelled'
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

        <!-- Barra superior: búsqueda -->
        <div class="flex flex-col sm:flex-row gap-3">
            <div class="relative flex-1">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">🔍</span>
                <input v-model="searchQuery" type="text" placeholder="Buscar por cliente o número de pedido..."
                    class="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
            </div>
            <button
                class="flex items-center gap-2 px-4 py-2.5 text-sm text-stone-600 bg-white border border-stone-200 rounded-xl hover:bg-stone-50 transition-colors">
                <span>⇅</span> Ordenar
            </button>
        </div>

        <!-- Filtros por estado -->
        <div class="flex flex-wrap gap-2">
            <button v-for="f in filters" :key="f.value"
                class="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all duration-200"
                :class="activeFilter === f.value
                    ? 'bg-orange-500 text-white shadow-sm shadow-orange-200'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-orange-300'" @click="activeFilter = f.value">
                {{ f.label }}
                <span class="text-xs px-1.5 py-0.5 rounded-full font-bold"
                    :class="activeFilter === f.value ? 'bg-orange-400 text-white' : f.color">
                    {{ countByStatus[f.value] }}
                </span>
            </button>
        </div>

        <!-- Lista de pedidos -->
        <div v-if="filteredOrders.length === 0" class="bg-white rounded-2xl p-12 text-center border border-stone-100">
            <p class="text-4xl mb-3">🔍</p>
            <p class="text-stone-500 font-medium">No hay pedidos que coincidan</p>
            <p class="text-stone-400 text-sm mt-1">Intenta cambiar los filtros</p>
        </div>

        <div v-else class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            <div v-for="order in filteredOrders" :key="order.id"
                class="bg-white rounded-2xl border border-stone-100 shadow-sm hover:shadow-md hover:border-orange-200 transition-all duration-200 cursor-pointer overflow-hidden"
                @click="openOrder(order)">
                <!-- Header tarjeta -->
                <div class="flex items-center justify-between px-5 pt-5 pb-3">
                    <div class="flex items-center gap-3">
                        <div
                            class="w-9 h-9 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-sm">
                            {{ order.customerName.charAt(0) }}
                        </div>
                        <div>
                            <p class="text-sm font-bold text-stone-800">{{ order.customerName }}</p>
                            <p class="text-xs text-stone-400">{{ order.orderNumber }}</p>
                        </div>
                    </div>
                    <span class="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                        :class="statusConfig[order.status].classes">
                        <span class="w-1.5 h-1.5 rounded-full" :class="statusConfig[order.status].dot"></span>
                        {{ statusConfig[order.status].label }}
                    </span>
                </div>

                <!-- Items del pedido -->
                <div class="px-5 py-3 border-t border-stone-50">
                    <div v-for="item in order.items" :key="item.id" class="flex items-center justify-between py-1">
                        <div class="flex items-center gap-2">
                            <span
                                class="w-5 h-5 rounded-full bg-orange-500 text-white text-xs flex items-center justify-center font-bold shrink-0">
                                {{ item.quantity }}
                            </span>
                            <span class="text-sm text-stone-700">{{ item.product.name }}</span>
                        </div>
                        <span class="text-sm text-stone-500">${{ item.subtotal.toFixed(2) }}</span>
                    </div>
                    <p v-if="order.notes" class="text-xs text-stone-400 mt-2 italic">
                        📝 {{ order.notes }}
                    </p>
                </div>

                <!-- Footer tarjeta -->
                <div class="flex items-center justify-between px-5 py-3 bg-stone-50 border-t border-stone-100">
                    <div class="flex items-center gap-3 text-xs text-stone-400">
                        <span>{{ order.isDelivery ? '🛵 Domicilio' : '🏪 Local' }}</span>
                        <span>🕐 {{ formatTime(order.createdAt) }}</span>
                    </div>
                    <span class="text-base font-bold text-stone-800">${{ order.total.toFixed(2) }}</span>
                </div>

                <!-- Botón acción rápida -->
                <div v-if="nextStatus[order.status]" class="px-5 pb-4 pt-2" @click.stop>
                    <button
                        class="w-full py-2 text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors"
                        @click="advanceStatus(order.id)">
                        {{ nextStatusLabel[order.status] }} pedido
                    </button>
                </div>
            </div>
        </div>

        <!-- Modal detalle pedido -->
        <Teleport to="body">
            <Transition name="fade">
                <div v-if="selectedOrder" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                    @click.self="closeModal">
                    <Transition name="slide-up">
                        <div v-if="selectedOrder"
                            class="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                            <!-- Header modal -->
                            <div class="flex items-center justify-between px-6 py-4 border-b border-stone-100">
                                <div>
                                    <h3 class="font-bold text-stone-800">{{ selectedOrder.orderNumber }}</h3>
                                    <p class="text-xs text-stone-400">{{ formatDate(selectedOrder.createdAt) }} · {{
                                        formatTime(selectedOrder.createdAt) }}</p>
                                </div>
                                <button
                                    class="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center transition-colors text-stone-500"
                                    @click="closeModal">
                                    ✕
                                </button>
                            </div>

                            <!-- Info cliente -->
                            <div class="px-6 py-4 bg-orange-50 border-b border-orange-100">
                                <div class="flex items-center gap-3">
                                    <div
                                        class="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold">
                                        {{ selectedOrder.customerName.charAt(0) }}
                                    </div>
                                    <div>
                                        <p class="font-semibold text-stone-800">{{ selectedOrder.customerName }}</p>
                                        <p class="text-sm text-stone-500">{{ selectedOrder.customerPhone }}</p>
                                    </div>
                                    <span
                                        class="ml-auto flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                                        :class="statusConfig[selectedOrder.status].classes">
                                        <span class="w-1.5 h-1.5 rounded-full"
                                            :class="statusConfig[selectedOrder.status].dot"></span>
                                        {{ statusConfig[selectedOrder.status].label }}
                                    </span>
                                </div>
                                <div v-if="selectedOrder.isDelivery && selectedOrder.deliveryAddress"
                                    class="mt-3 flex items-start gap-2 text-sm text-stone-600">
                                    <span>🛵</span>
                                    <span>{{ selectedOrder.deliveryAddress }}</span>
                                </div>
                                <div v-else class="mt-3 flex items-center gap-2 text-sm text-stone-600">
                                    <span>🏪</span>
                                    <span>Consumo en local</span>
                                </div>
                            </div>

                            <!-- Items -->
                            <div class="px-6 py-4 space-y-3 max-h-52 overflow-y-auto">
                                <div v-for="item in selectedOrder.items" :key="item.id"
                                    class="flex items-center justify-between">
                                    <div class="flex items-center gap-3">
                                        <span
                                            class="w-6 h-6 rounded-full bg-orange-500 text-white text-xs flex items-center justify-center font-bold">
                                            {{ item.quantity }}
                                        </span>
                                        <div>
                                            <p class="text-sm font-medium text-stone-700">{{ item.product.name }}</p>
                                            <p v-if="item.notes" class="text-xs text-stone-400 italic">{{ item.notes }}
                                            </p>
                                        </div>
                                    </div>
                                    <span class="text-sm font-semibold text-stone-700">${{ item.subtotal.toFixed(2)
                                        }}</span>
                                </div>
                            </div>

                            <!-- Notas + Total -->
                            <div class="px-6 py-4 border-t border-stone-100 space-y-3">
                                <p v-if="selectedOrder.notes"
                                    class="text-sm text-stone-500 italic bg-amber-50 px-3 py-2 rounded-xl">
                                    📝 {{ selectedOrder.notes }}
                                </p>
                                <div class="flex items-center justify-between">
                                    <span class="text-sm text-stone-500">Total del pedido</span>
                                    <span class="text-xl font-bold text-stone-800">${{ selectedOrder.total.toFixed(2)
                                        }}</span>
                                </div>
                            </div>

                            <!-- Acciones modal -->
                            <div class="px-6 pb-6 flex gap-3">
                                <button v-if="nextStatus[selectedOrder.status]"
                                    class="flex-1 py-3 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors"
                                    @click="advanceStatus(selectedOrder.id)">
                                    {{ nextStatusLabel[selectedOrder.status] }} pedido
                                </button>
                                <button
                                    v-if="selectedOrder.status === 'pending' || selectedOrder.status === 'preparing'"
                                    class="px-4 py-3 text-sm font-medium text-red-500 border border-red-200 hover:bg-red-50 rounded-xl transition-colors"
                                    @click="cancelOrder(selectedOrder.id)">
                                    Cancelar
                                </button>
                                <button v-if="!nextStatus[selectedOrder.status]"
                                    class="flex-1 py-3 text-sm font-medium text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
                                    @click="closeModal">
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

<style scoped>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

.slide-up-enter-active {
    transition: transform 0.25s ease, opacity 0.25s ease;
}

.slide-up-leave-active {
    transition: transform 0.2s ease, opacity 0.2s ease;
}

.slide-up-enter-from {
    transform: translateY(20px);
    opacity: 0;
}

.slide-up-leave-to {
    transform: translateY(10px);
    opacity: 0;
}
</style>