<script setup lang="ts">
import { ref, computed } from 'vue'

interface InventoryItem {
  id: number; name: string; category: string
  stock: number; minStock: number; unit: string; lastUpdated?: string
}

const items = ref<InventoryItem[]>([
  { id: 1,  name: 'Granos de café',    category: 'Café',      stock: 12, minStock: 5,  unit: 'kg',      lastUpdated: '2024-01-15' },
  { id: 2,  name: 'Leche entera',      category: 'Lácteos',   stock: 8,  minStock: 10, unit: 'L',       lastUpdated: '2024-01-15' },
  { id: 3,  name: 'Leche de almendra', category: 'Lácteos',   stock: 3,  minStock: 5,  unit: 'L',       lastUpdated: '2024-01-14' },
  { id: 4,  name: 'Jarabe de caramelo',category: 'Jarabes',   stock: 6,  minStock: 3,  unit: 'botellas',lastUpdated: '2024-01-15' },
  { id: 5,  name: 'Jarabe de vainilla',category: 'Jarabes',   stock: 2,  minStock: 3,  unit: 'botellas',lastUpdated: '2024-01-13' },
  { id: 6,  name: 'Crema para batir',  category: 'Lácteos',   stock: 15, minStock: 8,  unit: 'L',       lastUpdated: '2024-01-15' },
  { id: 7,  name: 'Harina',            category: 'Panadería', stock: 20, minStock: 10, unit: 'kg',      lastUpdated: '2024-01-12' },
  { id: 8,  name: 'Mantequilla',       category: 'Panadería', stock: 4,  minStock: 5,  unit: 'kg',      lastUpdated: '2024-01-14' },
  { id: 9,  name: 'Chocolate en polvo',category: 'Café',      stock: 7,  minStock: 4,  unit: 'kg',      lastUpdated: '2024-01-15' },
  { id: 10, name: 'Vasos desechables', category: 'Insumos',   stock: 200,minStock: 100,unit: 'pzas',    lastUpdated: '2024-01-10' },
])

const searchQuery    = ref('')
const activeCategory = ref('Todos')
const showModal      = ref(false)
const editingItem    = ref<InventoryItem | null>(null)
const form           = ref({ name: '', category: '', stock: 0, minStock: 0, unit: '' })

const categories = ['Todos', 'Café', 'Lácteos', 'Jarabes', 'Panadería', 'Insumos']
const categoryEmoji: Record<string, string> = {
  'Café':'☕','Lácteos':'🥛','Jarabes':'🍯','Panadería':'🥐','Insumos':'📦',
}

function stockStatus(item: InventoryItem) {
  if (item.stock === 0)              return { label: 'Agotado',    badge: 'badge--cancelled', bar: 'progress-bar--red',   width: '0%' }
  if (item.stock < item.minStock)    return { label: 'Stock bajo', badge: 'badge--pending',   bar: 'progress-bar--amber', width: Math.round(item.stock / item.minStock * 100) + '%' }
  return                                    { label: 'OK',         badge: 'badge--ready',     bar: 'progress-bar--green', width: '100%' }
}

const filteredItems = computed(() =>
  items.value.filter(i => {
    const matchCat    = activeCategory.value === 'Todos' || i.category === activeCategory.value
    const matchSearch = i.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    return matchCat && matchSearch
  })
)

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

function closeModal() { showModal.value = false; editingItem.value = null }

function saveItem() {
  if (editingItem.value) {
    const idx = items.value.findIndex(i => i.id === editingItem.value!.id)
    if (idx !== -1) items.value[idx] = { ...items.value[idx], ...form.value, lastUpdated: new Date().toISOString().split('T')[0] }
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

    <div v-if="lowStockCount > 0" class="alert alert--warning">
      <span class="text-2xl">⚠️</span>
      <div>
        <p class="alert__title">{{ lowStockCount }} producto{{ lowStockCount > 1 ? 's' : '' }} con stock bajo</p>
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
        <span v-if="cat !== 'Todos'">{{ categoryEmoji[cat] }}</span>
        {{ cat }}
      </button>
    </div>

    <div class="card overflow-hidden">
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
                <div class="flex items-center gap-3">
                  <span class="text-xl">{{ categoryEmoji[item.category] ?? '📦' }}</span>
                  <div>
                    <p class="text-sm font-semibold text-stone-800">{{ item.name }}</p>
                    <p class="text-xs text-stone-400">Mín: {{ item.minStock }} {{ item.unit }}</p>
                  </div>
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
                    <select v-model="form.category" class="form-select">
                      <option v-for="cat in categories.filter(c => c !== 'Todos')" :key="cat" :value="cat">{{ cat }}</option>
                    </select>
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