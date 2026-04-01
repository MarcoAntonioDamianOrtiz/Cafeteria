<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Order } from '@/types/order.types'
import type { OrderStatus } from '@/types/api.types'

const route = useRoute()
const router = useRouter()

// Mock — reemplazar con ordersService.getById(id) cuando tengas backend
const order = ref<Order>({
    id: 1,
    orderNumber: '#0041',
    status: 'preparing',
    customerName: 'María López',
    customerPhone: '555-1234',
    isDelivery: true,
    deliveryAddress: 'Av. Reforma 123, Col. Centro',
    total: 87.00,
    notes: 'Sin azúcar por favor, tocar el timbre al llegar',
    createdAt: '2024-01-15T14:32:00',
    updatedAt: '2024-01-15T14:35:00',
    items: [
        {
            id: 1, quantity: 2, unitPrice: 32.00, subtotal: 64.00, notes: 'Extra caramelo',
            product: { id: 1, name: 'Caramel Macchiato', description: '', price: 32.00, imageUrl: null, isAvailable: true, stock: 10, createdAt: '', updatedAt: '', category: { id: 1, name: 'Bebidas Calientes', slug: 'bebidas-calientes', isActive: true } },
        },
        {
            id: 2, quantity: 1, unitPrice: 23.00, subtotal: 23.00, notes: '',
            product: { id: 2, name: 'Croissant de Almendra', description: '', price: 23.00, imageUrl: null, isAvailable: true, stock: 5, createdAt: '', updatedAt: '', category: { id: 3, name: 'Comida', slug: 'comida', isActive: true } },
        },
    ],
})

const statusConfig: Record<OrderStatus, { label: string; classes: string; dot: string }> = {
    pending: { label: 'Pendiente', classes: 'bg-amber-100 text-amber-700', dot: 'bg-amber-500' },
    preparing: { label: 'Preparando', classes: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
    ready: { label: 'Listo', classes: 'bg-green-100 text-green-700', dot: 'bg-green-500' },
    delivered: { label: 'Entregado', classes: 'bg-stone-100 text-stone-500', dot: 'bg-stone-400' },
    cancelled: { label: 'Cancelado', classes: 'bg-red-100 text-red-600', dot: 'bg-red-500' },
}

const steps: { status: OrderStatus; label: string; icon: string }[] = [
    { status: 'pending', label: 'Recibido', icon: '📋' },
    { status: 'preparing', label: 'Preparando', icon: '👨‍🍳' },
    { status: 'ready', label: 'Listo', icon: '✅' },
    { status: 'delivered', label: 'Entregado', icon: '🛵' },
]

const stepOrder = ['pending', 'preparing', 'ready', 'delivered']

function currentStepIndex() {
    return stepOrder.indexOf(order.value.status)
}

function isStepDone(status: string) {
    return stepOrder.indexOf(order.value.status) >= stepOrder.indexOf(status)
}

const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
    pending: 'preparing',
    preparing: 'ready',
    ready: 'delivered',
}

const nextStatusLabel: Partial<Record<OrderStatus, string>> = {
    pending: 'Aceptar pedido',
    preparing: 'Marcar como listo',
    ready: 'Marcar como entregado',
}

function advanceStatus() {
    const next = nextStatus[order.value.status]
    if (next) {
        order.value.status = next
        order.value.updatedAt = new Date().toISOString()
        // Cuando tengas backend: ordersService.updateStatus(order.value.id, next)
    }
}

function cancelOrder() {
    order.value.status = 'cancelled'
}

function formatDateTime(dateStr: string) {
    return new Date(dateStr).toLocaleString('es-MX', {
        day: 'numeric', month: 'short',
        hour: '2-digit', minute: '2-digit',
    })
}

onMounted(() => {
    // Cuando tengas backend:
    // const id = Number(route.params.id)
    // const data = await ordersService.getById(id)
    // order.value = data
})
</script>

<template>
    <div class="max-w-2xl mx-auto space-y-5">

        <!-- Botón volver -->
        <button
            class="flex items-center gap-2 text-sm text-stone-500 hover:text-orange-500 transition-colors font-medium"
            @click="router.back()">
            ← Volver a pedidos
        </button>

        <!-- Header pedido -->
        <div class="bg-white rounded-2xl p-6 border border-stone-100 shadow-sm">
            <div class="flex items-start justify-between flex-wrap gap-4">
                <div>
                    <h2 class="text-2xl font-black text-stone-800">{{ order.orderNumber }}</h2>
                    <p class="text-sm text-stone-400 mt-1">
                        Creado {{ formatDateTime(order.createdAt) }}
                    </p>
                </div>
                <span class="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold"
                    :class="statusConfig[order.status].classes">
                    <span class="w-2 h-2 rounded-full animate-pulse" :class="statusConfig[order.status].dot"></span>
                    {{ statusConfig[order.status].label }}
                </span>
            </div>

            <!-- Timeline de estados -->
            <div v-if="order.status !== 'cancelled'" class="mt-6">
                <div class="flex items-center justify-between relative">
                    <!-- Línea de fondo -->
                    <div class="absolute top-5 left-0 right-0 h-0.5 bg-stone-100 z-0"></div>
                    <!-- Línea de progreso -->
                    <div class="absolute top-5 left-0 h-0.5 bg-orange-500 z-0 transition-all duration-700"
                        :style="{ width: (currentStepIndex() / (steps.length - 1) * 100) + '%' }"></div>

                    <div v-for="step in steps" :key="step.status"
                        class="relative z-10 flex flex-col items-center gap-2">
                        <div class="w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all duration-300"
                            :class="isStepDone(step.status)
                                ? 'bg-orange-500 shadow-lg shadow-orange-200'
                                : 'bg-stone-100'">
                            {{ step.icon }}
                        </div>
                        <span class="text-xs font-medium"
                            :class="isStepDone(step.status) ? 'text-orange-500' : 'text-stone-400'">
                            {{ step.label }}
                        </span>
                    </div>
                </div>
            </div>

            <!-- Cancelado -->
            <div v-else class="mt-4 flex items-center gap-3 px-4 py-3 bg-red-50 border border-red-100 rounded-xl">
                <span class="text-red-500">⚠</span>
                <p class="text-sm text-red-600 font-medium">Este pedido fue cancelado</p>
            </div>
        </div>

        <!-- Info cliente -->
        <div class="bg-white rounded-2xl p-6 border border-stone-100 shadow-sm space-y-4">
            <h3 class="font-bold text-stone-800">Cliente</h3>
            <div class="flex items-center gap-4">
                <div
                    class="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-black text-lg shrink-0">
                    {{ order.customerName.charAt(0) }}
                </div>
                <div class="flex-1">
                    <p class="font-semibold text-stone-800">{{ order.customerName }}</p>
                    <p class="text-sm text-stone-400">{{ order.customerPhone }}</p>
                </div>

                <a>:href="`tel:${order.customerPhone}`"
                class="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center text-green-600
                hover:bg-green-200 transition-colors"
                >
                📞
                </a>
            </div>

            <!-- Tipo de pedido -->
            <div class="flex items-start gap-3 px-4 py-3 rounded-xl"
                :class="order.isDelivery ? 'bg-orange-50' : 'bg-stone-50'">
                <span class="text-xl">{{ order.isDelivery ? '🛵' : '🏪' }}</span>
                <div>
                    <p class="text-sm font-semibold text-stone-700">
                        {{ order.isDelivery ? 'Entrega a domicilio' : 'Consumo en local' }}
                    </p>
                    <p v-if="order.isDelivery && order.deliveryAddress" class="text-sm text-stone-500 mt-0.5">
                        {{ order.deliveryAddress }}
                    </p>
                </div>
            </div>

            <!-- Notas -->
            <div v-if="order.notes"
                class="flex items-start gap-3 px-4 py-3 bg-amber-50 border border-amber-100 rounded-xl">
                <span>📝</span>
                <p class="text-sm text-stone-600 italic">{{ order.notes }}</p>
            </div>
        </div>

        <!-- Items del pedido -->
        <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <div class="px-6 py-4 border-b border-stone-100">
                <h3 class="font-bold text-stone-800">Productos del pedido</h3>
            </div>
            <div class="divide-y divide-stone-50">
                <div v-for="item in order.items" :key="item.id" class="flex items-center gap-4 px-6 py-4">
                    <!-- Cantidad -->
                    <div
                        class="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {{ item.quantity }}
                    </div>
                    <!-- Info producto -->
                    <div class="flex-1">
                        <p class="font-semibold text-stone-800">{{ item.product.name }}</p>
                        <p v-if="item.notes" class="text-xs text-stone-400 mt-0.5 italic">{{ item.notes }}</p>
                        <p class="text-xs text-stone-400 mt-0.5">
                            ${{ item.unitPrice.toFixed(2) }} c/u
                        </p>
                    </div>
                    <!-- Subtotal -->
                    <p class="font-bold text-stone-800">${{ item.subtotal.toFixed(2) }}</p>
                </div>
            </div>

            <!-- Total -->
            <div class="flex items-center justify-between px-6 py-4 bg-stone-50 border-t border-stone-100">
                <span class="text-sm text-stone-500">Total del pedido</span>
                <span class="text-2xl font-black text-stone-800">${{ order.total.toFixed(2) }}</span>
            </div>
        </div>

        <!-- Acciones -->
        <div v-if="order.status !== 'delivered' && order.status !== 'cancelled'" class="flex gap-3">
            <button v-if="nextStatus[order.status]"
                class="flex-1 py-4 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-2xl transition-all shadow-lg shadow-orange-200 hover:-translate-y-0.5 active:translate-y-0"
                @click="advanceStatus">
                {{ nextStatusLabel[order.status] }}
            </button>
            <button v-if="order.status === 'pending' || order.status === 'preparing'"
                class="px-6 py-4 text-sm font-semibold text-red-500 border-2 border-red-200 hover:bg-red-50 rounded-2xl transition-colors"
                @click="cancelOrder">
                Cancelar pedido
            </button>
        </div>

    </div>
</template>