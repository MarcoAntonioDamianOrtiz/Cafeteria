<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import api from '@/services/api'

interface InventoryItem {
  id: number; name: string; category: string
  stock: number; minStock: number; unit: string; lastUpdated?: string
}

const items = ref<InventoryItem[]>([])
const isLoading = ref(true)
const searchQuery = ref('')
const activeCategory = ref('Todos')
const showModal = ref(false)
const editingItem = ref<InventoryItem | null>(null)
const form = ref({ name: '', category: '', stock: 0, minStock: 0, unit: '' })

const categories = computed(() => {
  const cats = [...new Set(items.value.map(i => i.category))]
  return ['Todos', ...cats]
})

function stockStatus(item: InventoryItem) {
  if (item.stock === 0)           return { label: 'Agotado',    badge: 'badge--cancelled', bar: 'progress-bar--red',   width: '0%' }
  if (item.stock < item.minStock) return { label: 'Stock bajo', badge: 'badge--pending',   bar: 'progress-bar--amber', width: Math.round(item.stock / item.minStock * 100) + '%' }
  return                                 { label: 'OK',         badge: 'badge--ready',     bar: 'progress-bar--green', width: '100%' }
}

const filteredItems = computed(() =>
  items.value.filter(i => {
    const matchCat    = activeCategory.value === 'Todos' || i.category === activeCategory.value
    const matchSearch = i.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    return matchCat && matchSearch
  })
)

const lowStockCount = computed(() => items.value.filter(i => i.stock < i.minStock).length)

async function fetchInventory() {
  isLoading.value = true
  try {
    // TODO: reemplazar con el endpoint real
    // const { data } = await api.get('/inventario/')
    // items.value = data.results ?? data
  } catch (err) {
    console.error('Error al cargar inventario:', err)
  } finally {
    isLoading.value = false
  }
}

async function adjustStock(id: number, delta: number) {
  const item = items.value.find(i => i.id === id)
  if (!item) return
  const newStock = Math.max(0, item.stock + delta)
  try {
    // TODO: reemplazar con el endpoint real
    // await api.patch(`/inventario/${id}/`, { stock: newStock })
    item.stock = newStock
  } catch (err) {
    console.error('Error al ajustar stock:', err)
  }
}

function openEdit(item: InventoryItem) {
  editingItem.value = item
  form.value = { name: item.name, category: item.category, stock: item.stock, minStock: item.minStock, unit: item.unit }
  showModal.value = true
}

function openCreate() {
  editingItem.value = null
  form.value = { name: '', category: '', stock: 0, minStock: 0, unit: '' }
  showModal.value = true
}

function closeModal() { showModal.value = false; editingItem.value = null }

async function saveItem() {
  try {
    if (editingItem.value) {
      // TODO: reemplazar con el endpoint real
      // await api.patch(`/inventario/${editingItem.value.id}/`, form.value)
      const idx = items.value.findIndex(i => i.id === editingItem.value!.id)
      if (idx !== -1) items.value[idx] = { ...items.value[idx], ...form.value, lastUpdated: new Date().toISOString().split('T')[0] }
    } else {
      // TODO: reemplazar con el endpoint real
      // const { data } = await api.post('/inventario/', form.value)
      // items.value.push(data)
      items.value.push({ id: Date.now(), ...form.value, lastUpdated: new Date().toISOString().split('T')[0] })
    }
    closeModal()
  } catch (err) {
    console.error('Error al guardar:', err)
  }
}

onMounted(() => {
  fetchInventory()
})
</script>

<template>
  <div class="space-y-5">

    <div v-if="lowStockCount > 0 && !isLoading" class="alert alert--warning">
      <span class="text-2xl">⚠️</span>
      <div>
        <p class="alert__title">{{ lowStockCount }} ingrediente{{ lowStockCount > 1 ? 's' : '' }} con stock bajo</p>
        <p class="alert__sub">Revisa los artículos marcados en amarillo</p>
      </div>
    </div>

    <div class="flex flex-col sm:flex-row gap-3">
      <div class="search-wrapper">
        <span class="search-icon">🔍</span>
        <input v-model="searchQuery" type="text" placeholder="Buscar ingrediente..." class="search-input" />
      </div>
      <button class="btn btn--primary px-5 py-2.5" @click="openCreate">+ Nuevo ingrediente</button>
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        v-for="cat in categories"
        :key="cat"
        class="filter-btn"
        :class="activeCategory === cat ? 'filter-btn--active' : 'filter-btn--inactive'"
        @click="activeCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <!-- Cargando -->
    <div v-if="isLoading" class="card p-6 animate-pulse space-y-4">
      <div v-for="i in 5" :key="i" class="flex items-center gap-4">
        <div class="w-10 h-10 rounded-xl bg-stone-100"></div>
        <div class="flex-1 space-y-2">
          <div class="h-4 bg-stone-100 rounded-full w-1/3"></div>
          <div class="h-3 bg-stone-100 rounded-full w-1/4"></div>
        </div>
        <div class="h-4 bg-stone-100 rounded-full w-20"></div>
      </div>
    </div>

    <!-- Sin datos -->
    <div v-else-if="items.length === 0" class="empty-state">
      <p class="empty-state__icon">📦</p>
      <p class="empty-state__title">No hay ingredientes registrados</p>
      <p class="empty-state__sub">Agrega tu primer ingrediente con el botón de arriba</p>
    </div>

    <!-- Tabla -->
    <div v-else class="card overflow-hidden">
      <div class="table-wrapper">
        <table class="table">
          <thead>
            <tr class="table__head-row">
              <th class="table__th">Ingrediente</th>
              <th class="table__th hidden sm:table-cell">Categoría</th>
              <th class="table__th">Stock actual</th>
              <th class="table__th hidden md:table-cell">Estado</th>
              <th class="table__th">Ajustar</th>
              <th class="table__th"></th>
            </tr>
          </thead>
          <tbody class="table__divider">
            <tr
              v-for="item in filteredItems"
              :key="item.id"
              class="table__row"
              :class="item.stock < item.minStock ? 'bg-amber-50/30' : ''"
            >
              <td class="table__td">
                <div>
                  <p class="text-sm font-semibold text-stone-800">{{ item.name }}</p>
                  <p class="text-xs text-stone-400">Mín: {{ item.minStock }} {{ item.unit }}</p>
                </div>
              </td>
              <td class="table__td hidden sm:table-cell">
                <span class="text-sm text-stone-500">{{ item.category }}</span>
              </td>
              <td class="table__td">
                <div class="space-y-1.5">
                  <p class="text-sm font-bold text-stone-800">
                    {{ item.stock }} <span class="text-xs font-normal text-stone-400">{{ item.unit }}</span>
                  </p>
                  <div class="progress-track w-24">
                    <div class="progress-bar" :class="stockStatus(item).bar" :style="{ width: stockStatus(item).width }"></div>
                  </div>
                </div>
              </td>
              <td class="table__td hidden md:table-cell">
                <span class="badge" :class="stockStatus(item).badge">{{ stockStatus(item).label }}</span>
              </td>
              <td class="table__td">
                <div class="flex items-center gap-2">
                  <button class="w-7 h-7 rounded-lg bg-stone-100 hover:bg-red-100 hover:text-red-600 flex items-center justify-center text-stone-600 font-bold transition-colors text-sm" @click="adjustStock(item.id, -1)">−</button>
                  <span class="text-sm font-bold text-stone-700 w-6 text-center">{{ item.stock }}</span>
                  <button class="w-7 h-7 rounded-lg bg-stone-100 hover:bg-green-100 hover:text-green-600 flex items-center justify-center text-stone-600 font-bold transition-colors text-sm" @click="adjustStock(item.id, 1)">+</button>
                </div>
              </td>
              <td class="table__td">
                <button class="btn--link" @click="openEdit(item)">Editar</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
          <Transition name="slide-up">
            <div v-if="showModal" class="modal">
              <div class="modal__header">
                <h3 class="modal__title">{{ editingItem ? 'Editar ingrediente' : 'Nuevo ingrediente' }}</h3>
                <button class="modal__close" @click="closeModal">✕</button>
              </div>
              <form class="modal__body" @submit.prevent="saveItem">
                <div class="space-y-1.5">
                  <label class="form-label">Nombre</label>
                  <input v-model="form.name" type="text" required placeholder="Ej. Leche entera" class="form-input" />
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div class="space-y-1.5">
                    <label class="form-label">Categoría</label>
                    <input v-model="form.category" type="text" required placeholder="Ej. Lácteos" class="form-input" />
                  </div>
                  <div class="space-y-1.5">
                    <label class="form-label">Unidad</label>
                    <input v-model="form.unit" type="text" required placeholder="kg, L, pzas..." class="form-input" />
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                  <div class="space-y-1.5">
                    <label class="form-label">Stock actual</label>
                    <input v-model.number="form.stock" type="number" min="0" required class="form-input" />
                  </div>
                  <div class="space-y-1.5">
                    <label class="form-label">Stock mínimo</label>
                    <input v-model.number="form.minStock" type="number" min="0" required class="form-input" />
                  </div>
                </div>
                <div class="modal__footer px-0 pb-0">
                  <button type="button" class="btn btn--secondary flex-1 py-3" @click="closeModal">Cancelar</button>
                  <button type="submit" class="btn btn--primary flex-1 py-3">Guardar</button>
                </div>
              </form>
            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>