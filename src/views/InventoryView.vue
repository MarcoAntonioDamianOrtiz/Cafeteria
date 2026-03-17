<script setup lang="ts">
import { ref, computed } from 'vue'

interface InventoryItem {
    id: number
    name: string
    category: string
    stock: number
    minStock: number
    unit: string
    lastUpdated?: string
}

const items = ref<InventoryItem[]>([
    { id: 1, name: 'Granos de café', category: 'Café', stock: 12, minStock: 5, unit: 'kg', lastUpdated: '2024-01-15' },
    { id: 2, name: 'Leche entera', category: 'Lácteos', stock: 8, minStock: 10, unit: 'L', lastUpdated: '2024-01-15' },
    { id: 3, name: 'Leche de almendra', category: 'Lácteos', stock: 3, minStock: 5, unit: 'L', lastUpdated: '2024-01-14' },
    { id: 4, name: 'Jarabe de caramelo', category: 'Jarabes', stock: 6, minStock: 3, unit: 'botellas', lastUpdated: '2024-01-15' },
    { id: 5, name: 'Jarabe de vainilla', category: 'Jarabes', stock: 2, minStock: 3, unit: 'botellas', lastUpdated: '2024-01-13' },
    { id: 6, name: 'Crema para batir', category: 'Lácteos', stock: 15, minStock: 8, unit: 'L', lastUpdated: '2024-01-15' },
    { id: 7, name: 'Harina', category: 'Panadería', stock: 20, minStock: 10, unit: 'kg', lastUpdated: '2024-01-12' },
    { id: 8, name: 'Mantequilla', category: 'Panadería', stock: 4, minStock: 5, unit: 'kg', lastUpdated: '2024-01-14' },
    { id: 9, name: 'Chocolate en polvo', category: 'Café', stock: 7, minStock: 4, unit: 'kg', lastUpdated: '2024-01-15' },
    { id: 10, name: 'Vasos desechables', category: 'Insumos', stock: 200, minStock: 100, unit: 'pzas', lastUpdated: '2024-01-10' },
])

const searchQuery = ref('')
const activeCategory = ref('Todos')
const showModal = ref(false)
const editingItem = ref<InventoryItem | null>(null)

const form = ref({ name: '', category: '', stock: 0, minStock: 0, unit: '' })

const categories = ['Todos', 'Café', 'Lácteos', 'Jarabes', 'Panadería', 'Insumos']

const categoryEmoji: Record<string, string> = {
    'Café': '☕',
    'Lácteos': '🥛',
    'Jarabes': '🍯',
    'Panadería': '🥐',
    'Insumos': '📦',
}

function stockStatus(item: InventoryItem) {
    if (item.stock === 0) return { label: 'Agotado', classes: 'bg-red-100 text-red-600', bar: 'bg-red-500', width: '0%' }
    if (item.stock < item.minStock) return { label: 'Stock bajo', classes: 'bg-amber-100 text-amber-700', bar: 'bg-amber-500', width: Math.round(item.stock / item.minStock * 100) + '%' }
    return { label: 'OK', classes: 'bg-green-100 text-green-700', bar: 'bg-green-500', width: '100%' }
}

const filteredItems = computed(() => {
    return items.value.filter(i => {
        const matchCat = activeCategory.value === 'Todos' || i.category === activeCategory.value
        const matchSearch = i.name.toLowerCase().includes(searchQuery.value.toLowerCase())
        return matchCat && matchSearch
    })
})

const lowStockCount = computed(() => items.value.filter(i => i.stock < i.minStock).length)

function openEdit(item: InventoryItem) {
    editingItem.value = item
    form.value = { name: item.name, category: item.category, stock: item.stock, minStock: item.minStock, unit: item.unit }
    showModal.value = true
}

function openCreate() {
    editingItem.value = null
    form.value = { name: '', category: 'Café', stock: 0, minStock: 0, unit: '' }
    showModal.value = true
}

function closeModal() {
    showModal.value = false
    editingItem.value = null
}

function saveItem() {
    if (editingItem.value) {
        const idx = items.value.findIndex(i => i.id === editingItem.value!.id)
        if (idx !== -1) {
            items.value[idx] = { ...items.value[idx], ...form.value, lastUpdated: new Date().toISOString().split('T')[0] }
        }
    } else {
        items.value.push({ id: Date.now(), ...form.value, lastUpdated: new Date().toISOString().split('T')[0] })
    }
    closeModal()
}

function adjustStock(id: number, delta: number) {
    const item = items.value.find(i => i.id === id)
    if (item) item.stock = Math.max(0, item.stock + delta)
}
</script>

<template>
    <div class="space-y-5">

        <!-- Alerta stock bajo -->
        <div v-if="lowStockCount > 0"
            class="flex items-center gap-3 px-5 py-4 bg-amber-50 border border-amber-200 rounded-2xl">
            <span class="text-2xl">⚠️</span>
            <div>
                <p class="font-semibold text-amber-800">
                    {{ lowStockCount }} producto{{ lowStockCount > 1 ? 's' : '' }} con stock bajo
                </p>
                <p class="text-sm text-amber-600">Revisa los artículos marcados en amarillo</p>
            </div>
        </div>

        <!-- Barra superior -->
        <div class="flex flex-col sm:flex-row gap-3">
            <div class="relative flex-1">
                <span class="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">🔍</span>
                <input v-model="searchQuery" type="text" placeholder="Buscar ingrediente..."
                    class="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
            </div>
            <button
                class="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors shadow-sm shadow-orange-200"
                @click="openCreate">
                <span>+</span> Nuevo ingrediente
            </button>
        </div>

        <!-- Filtros -->
        <div class="flex flex-wrap gap-2">
            <button v-for="cat in categories" :key="cat"
                class="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-xl transition-all" :class="activeCategory === cat
                    ? 'bg-orange-500 text-white shadow-sm shadow-orange-200'
                    : 'bg-white text-stone-600 border border-stone-200 hover:border-orange-300'" @click="activeCategory = cat">
                <span v-if="cat !== 'Todos'">{{ categoryEmoji[cat] }}</span>
                {{ cat }}
            </button>
        </div>

        <!-- Tabla -->
        <div class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead>
                        <tr class="bg-stone-50 border-b border-stone-100">
                            <th
                                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">
                                Ingrediente</th>
                            <th
                                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden sm:table-cell">
                                Categoría</th>
                            <th
                                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">
                                Stock actual</th>
                            <th
                                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden md:table-cell">
                                Estado</th>
                            <th
                                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">
                                Ajustar</th>
                            <th
                                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">
                            </th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-stone-50">
                        <tr v-for="item in filteredItems" :key="item.id" class="hover:bg-orange-50/50 transition-colors"
                            :class="item.stock < item.minStock && 'bg-amber-50/30'">
                            <td class="px-6 py-4">
                                <div class="flex items-center gap-3">
                                    <span class="text-xl">{{ categoryEmoji[item.category] ?? '📦' }}</span>
                                    <div>
                                        <p class="text-sm font-semibold text-stone-800">{{ item.name }}</p>
                                        <p class="text-xs text-stone-400">Mín: {{ item.minStock }} {{ item.unit }}</p>
                                    </div>
                                </div>
                            </td>
                            <td class="px-6 py-4 hidden sm:table-cell">
                                <span class="text-sm text-stone-500">{{ item.category }}</span>
                            </td>
                            <td class="px-6 py-4">
                                <div class="space-y-1.5">
                                    <p class="text-sm font-bold text-stone-800">
                                        {{ item.stock }} <span class="text-xs font-normal text-stone-400">{{ item.unit
                                            }}</span>
                                    </p>
                                    <div class="w-24 h-1.5 bg-stone-100 rounded-full overflow-hidden">
                                        <div class="h-full rounded-full transition-all duration-500"
                                            :class="stockStatus(item).bar" :style="{ width: stockStatus(item).width }">
                                        </div>
                                    </div>
                                </div>
                            </td>
                            <td class="px-6 py-4 hidden md:table-cell">
                                <span class="inline-flex px-2.5 py-1 rounded-full text-xs font-medium"
                                    :class="stockStatus(item).classes">
                                    {{ stockStatus(item).label }}
                                </span>
                            </td>
                            <td class="px-6 py-4">
                                <div class="flex items-center gap-2">
                                    <button
                                        class="w-7 h-7 rounded-lg bg-stone-100 hover:bg-red-100 hover:text-red-600 flex items-center justify-center text-stone-600 font-bold transition-colors text-sm"
                                        @click="adjustStock(item.id, -1)">−</button>
                                    <span class="text-sm font-bold text-stone-700 w-6 text-center">{{ item.stock
                                        }}</span>
                                    <button
                                        class="w-7 h-7 rounded-lg bg-stone-100 hover:bg-green-100 hover:text-green-600 flex items-center justify-center text-stone-600 font-bold transition-colors text-sm"
                                        @click="adjustStock(item.id, 1)">+</button>
                                </div>
                            </td>
                            <td class="px-6 py-4">
                                <button
                                    class="text-sm text-orange-500 hover:text-orange-600 font-medium transition-colors"
                                    @click="openEdit(item)">
                                    Editar
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Modal -->
        <Teleport to="body">
            <Transition name="fade">
                <div v-if="showModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
                    @click.self="closeModal">
                    <Transition name="slide-up">
                        <div v-if="showModal" class="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
                            <div class="flex items-center justify-between px-6 py-4 border-b border-stone-100">
                                <h3 class="font-bold text-stone-800">{{ editingItem ? 'Editar ingrediente' : 'Nuevo
                                    ingrediente' }}</h3>
                                <button
                                    class="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-500 transition-colors"
                                    @click="closeModal">✕</button>
                            </div>
                            <form class="px-6 py-5 space-y-4" @submit.prevent="saveItem">
                                <div class="space-y-1.5">
                                    <label class="text-sm font-semibold text-stone-700">Nombre</label>
                                    <input v-model="form.name" type="text" required placeholder="Ej. Leche entera"
                                        class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                                </div>
                                <div class="grid grid-cols-2 gap-4">
                                    <div class="space-y-1.5">
                                        <label class="text-sm font-semibold text-stone-700">Categoría</label>
                                        <select v-model="form.category"
                                            class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white">
                                            <option v-for="cat in categories.filter(c => c !== 'Todos')" :key="cat"
                                                :value="cat">{{ cat }}</option>
                                        </select>
                                    </div>
                                    <div class="space-y-1.5">
                                        <label class="text-sm font-semibold text-stone-700">Unidad</label>
                                        <input v-model="form.unit" type="text" required placeholder="kg, L, pzas..."
                                            class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                                    </div>
                                </div>
                                <div class="grid grid-cols-2 gap-4">
                                    <div class="space-y-1.5">
                                        <label class="text-sm font-semibold text-stone-700">Stock actual</label>
                                        <input v-model.number="form.stock" type="number" min="0" required
                                            class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                                    </div>
                                    <div class="space-y-1.5">
                                        <label class="text-sm font-semibold text-stone-700">Stock mínimo</label>
                                        <input v-model.number="form.minStock" type="number" min="0" required
                                            class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
                                    </div>
                                </div>
                                <div class="flex gap-3 pt-2">
                                    <button type="button"
                                        class="flex-1 py-3 text-sm font-medium text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
                                        @click="closeModal">Cancelar</button>
                                    <button type="submit"
                                        class="flex-1 py-3 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors">Guardar</button>
                                </div>
                            </form>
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