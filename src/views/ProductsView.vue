<script setup lang="ts">
import { ref, computed } from 'vue'
import { useProductsStore, type Product, type ProductPrice } from '@/stores/products'

const store = useProductsStore()

// ─── Filtros ──────────────────────────────────────────────────────────────────
const activeCategory = ref('Todos')
const searchQuery = ref('')
const showOnlyAvailable = ref(false)

const filterCategories = ['Todos', ...store.availableCategories]

const categoryEmoji: Record<string, string> = {
  'Café Caliente': '☕',
  'Sin Café Caliente': '🍵',
  'Café + Alcohol': '🥃',
  'Frío/Frappé Café': '🧊',
  'Frío/Frappé Sin Café': '🍦',
  'Tés': '🫖',
  'Tisanas': '🌿',
  'Smoothies': '🥤',
  'Otras Bebidas': '💧',
  'Crepas Dulces': '🥞',
  'Crepas Saladas': '🧀',
  'Bocadillos y Postres': '🍰',
}

const filteredProducts = computed(() =>
  store.products.filter(p => {
    const matchesCat = activeCategory.value === 'Todos' || p.category.name === activeCategory.value
    const matchesSearch = searchQuery.value === '' ||
      p.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesAvail = !showOnlyAvailable.value || p.isAvailable
    return matchesCat && matchesSearch && matchesAvail
  })
)

const totalCount = computed(() => filteredProducts.value.length)
const availableCount = computed(() => filteredProducts.value.filter(p => p.isAvailable).length)

// ─── Modal crear / editar ─────────────────────────────────────────────────────
const showModal = ref(false)
const editingId = ref<number | null>(null)
const isSaving = ref(false)

// Tipo de precio seleccionado en el formulario
type PriceMode = 'single' | 'ch_gr' | 'affogato'

const form = ref({
  name: '',
  description: '',
  category: 'Café Caliente',
  isAvailable: true,
  stock: 99,
  badge: '',
  priceMode: 'single' as PriceMode,
  priceSingle: 0,
  priceCH: 0,
  priceGR: 0,
  priceAff: 0,
})

const formErrors = ref<Record<string, string>>({})

function buildPrice(): ProductPrice {
  if (form.value.priceMode === 'ch_gr') return { ch: form.value.priceCH, gr: form.value.priceGR }
  if (form.value.priceMode === 'affogato') return { single: form.value.priceAff }
  return form.value.priceSingle
}

function priceModeFromProduct(price: ProductPrice): PriceMode {
  if (typeof price === 'object') {
    if ('single' in price) return 'affogato'
    return 'ch_gr'
  }
  return 'single'
}

function openCreate() {
  editingId.value = null
  form.value = { name: '', description: '', category: 'Café Caliente', isAvailable: true, stock: 99, badge: '', priceMode: 'single', priceSingle: 0, priceCH: 0, priceGR: 0, priceAff: 0 }
  formErrors.value = {}
  showModal.value = true
}

function openEdit(product: Product) {
  editingId.value = product.id
  const mode = priceModeFromProduct(product.price)
  form.value = {
    name: product.name,
    description: product.description,
    category: product.category.name,
    isAvailable: product.isAvailable,
    stock: product.stock,
    badge: '',
    priceMode: 'single' as PriceMode,
    priceSingle: typeof product.price === 'number' ? product.price : 0,
    priceCH: 0,
    priceGR: 0,
    priceAff: 0,
  }
  formErrors.value = {}
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingId.value = null
}

function validateForm(): boolean {
  formErrors.value = {}
  if (!form.value.name.trim()) formErrors.value.name = 'El nombre es requerido'
  if (!form.value.description.trim()) formErrors.value.description = 'La descripción es requerida'
  if (form.value.priceMode === 'single' && form.value.priceSingle <= 0)
    formErrors.value.price = 'El precio debe ser mayor a 0'
  if (form.value.priceMode === 'ch_gr' && (form.value.priceCH <= 0 || form.value.priceGR <= 0))
    formErrors.value.price = 'Ambos precios (CH y GR) deben ser mayores a 0'
  if (form.value.priceMode === 'affogato' && form.value.priceAff <= 0)
    formErrors.value.price = 'El precio debe ser mayor a 0'
  return Object.keys(formErrors.value).length === 0
}

async function saveProduct() {
  if (!validateForm()) return
  isSaving.value = true
  // Pequeño delay para feedback visual
  await new Promise(r => setTimeout(r, 300))

  const data = {
    name: form.value.name.trim(),
    description: form.value.description.trim(),
    price: buildPrice(),
    categoryName: form.value.category,
    isAvailable: form.value.isAvailable,
    stock: form.value.stock,
    badge: form.value.badge.trim() || undefined,
  }

  if (editingId.value !== null) {
    store.updateProduct(editingId.value, data)
  } else {
    store.addProduct(data)
  }

  isSaving.value = false
  closeModal()
}

// ─── Eliminar ─────────────────────────────────────────────────────────────────
const deleteConfirmId = ref<number | null>(null)

function confirmDelete(id: number) { deleteConfirmId.value = id }

function deleteProduct() {
  if (deleteConfirmId.value === null) return
  store.deleteProduct(deleteConfirmId.value)
  deleteConfirmId.value = null
}

// ─── Helpers de display ───────────────────────────────────────────────────────
function displayPrice(price: ProductPrice): string {
  if (typeof price === 'number') return `$${price}`
  if ('single' in price && price.single) return `$${price.single}`
  if ('ch' in price && 'gr' in price) return `$${price.ch} / $${price.gr}`
  return '—'
}

function priceSubLabel(price: ProductPrice): string | null {
  if (typeof price === 'object' && 'ch' in price) return 'CH / GR'
  if (typeof price === 'object' && 'single' in price) return 'precio único'
  return null
}
</script>

<template>
  <div class="space-y-5">

    <!-- BARRA SUPERIOR -->
    <div class="flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">🔍</span>
        <input v-model="searchQuery" type="text" placeholder="Buscar producto por nombre o descripción..."
          class="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent" />
      </div>
      <button class="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border transition-all"
        :class="showOnlyAvailable ? 'bg-green-500 text-white border-green-500 shadow-sm' : 'bg-white text-stone-600 border-stone-200 hover:border-orange-300'"
        @click="showOnlyAvailable = !showOnlyAvailable">
        <span>{{ showOnlyAvailable ? '✅' : '👁' }}</span>
        <span class="hidden sm:inline">{{ showOnlyAvailable ? 'Disponibles' : 'Ver todos' }}</span>
      </button>
      <button
        class="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors shadow-sm shadow-orange-200"
        @click="openCreate">
        <span>+</span> Nuevo producto
      </button>
    </div>

    <!-- CONTADORES -->
    <div class="flex items-center gap-2 text-sm text-stone-500">
      <span class="font-semibold text-stone-800">{{ totalCount }}</span> productos encontrados ·
      <span class="text-green-600 font-semibold">{{ availableCount }}</span> disponibles ·
      <span class="text-stone-400">{{ store.products.length }} en total</span>
    </div>

    <!-- FILTROS POR CATEGORÍA -->
    <div class="flex flex-wrap gap-2">
      <button v-for="cat in filterCategories" :key="cat"
        class="flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-xl transition-all duration-200" :class="activeCategory === cat
          ? 'bg-orange-500 text-white shadow-sm shadow-orange-200'
          : 'bg-white text-stone-600 border border-stone-200 hover:border-orange-300'" @click="activeCategory = cat">
        <span v-if="cat !== 'Todos'">{{ categoryEmoji[cat] }}</span>
        {{ cat }}
      </button>
    </div>

    <!-- ESTADO VACÍO -->
    <div v-if="filteredProducts.length === 0"
      class="bg-white rounded-2xl p-12 text-center border border-stone-100 shadow-sm">
      <p class="text-4xl mb-3">🔍</p>
      <p class="text-stone-500 font-medium">No hay productos que coincidan</p>
      <p class="text-stone-400 text-sm mt-1">Intenta cambiar los filtros o la búsqueda</p>
      <button
        class="mt-4 px-5 py-2.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors"
        @click="openCreate">
        + Agregar producto
      </button>
    </div>

    <!-- TABLA -->
    <div v-else class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="bg-stone-50 border-b border-stone-100">
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Producto</th>
              <th
                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden md:table-cell">
                Categoría</th>
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Precio</th>
              <th
                class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden sm:table-cell">
                Estado</th>
              <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-stone-50">
            <tr v-for="product in filteredProducts" :key="product.id" class="hover:bg-orange-50/40 transition-colors">
              <td class="px-6 py-4">
                <div class="flex items-center gap-3">
                  <div
                    class="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 bg-orange-50 border border-orange-100">
                    {{ categoryEmoji[product.category.name] ?? '☕' }}
                  </div>
                  <div>
                    <div class="flex items-center gap-1.5">
                      <p class="text-sm font-semibold text-stone-800 leading-tight">{{ product.name }}</p>
                      <!-- badge not supported in API yet -->
                    </div>
                    <p class="text-xs text-stone-400 mt-0.5 max-w-xs truncate">{{ product.description }}</p>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 hidden md:table-cell">
                <span
                  class="inline-flex items-center gap-1 text-xs font-medium text-stone-600 bg-stone-100 px-2.5 py-1 rounded-full">
                  {{ categoryEmoji[product.category.name] }} {{ product.category.name }}
                </span>
              </td>
              <td class="px-6 py-4">
                <div>
                  <p class="text-sm font-bold text-stone-800">{{ displayPrice(product.price) }}</p>
                  <p v-if="priceSubLabel(product.price)" class="text-xs text-stone-400 mt-0.5">{{
                    priceSubLabel(product.price) }}</p>
                </div>
              </td>
              <td class="px-6 py-4 hidden sm:table-cell">
                <!-- Click en el badge alterna disponibilidad directamente -->
                <button class="flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all select-none"
                  :class="product.isAvailable ? 'bg-green-100 hover:bg-green-200' : 'bg-stone-100 hover:bg-stone-200'"
                  @click="store.toggleAvailability(product.id)"
                  :title="product.isAvailable ? 'Click para desactivar' : 'Click para activar'">
                  <span class="w-2 h-2 rounded-full"
                    :class="product.isAvailable ? 'bg-green-500' : 'bg-stone-400'"></span>
                  <span class="text-xs font-semibold"
                    :class="product.isAvailable ? 'text-green-700' : 'text-stone-500'">
                    {{ product.isAvailable ? 'Disponible' : 'No disponible' }}
                  </span>
                </button>
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center gap-2">
                  <button
                    class="px-3 py-1.5 text-xs font-semibold text-orange-600 border border-orange-200 hover:bg-orange-50 rounded-lg transition-colors"
                    @click="openEdit(product)">
                    Editar
                  </button>
                  <button
                    class="px-3 py-1.5 text-xs font-semibold text-red-500 border border-red-200 hover:bg-red-50 rounded-lg transition-colors"
                    @click="confirmDelete(product.id)">
                    ✕
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- ─── MODAL CREAR / EDITAR ─────────────────────────────────────────────── -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="showModal" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          @click.self="closeModal">
          <Transition name="slide-up">
            <div v-if="showModal"
              class="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">

              <!-- Header del modal -->
              <div class="flex items-center justify-between px-6 py-4 border-b border-stone-100 shrink-0">
                <h3 class="font-bold text-stone-800">{{ editingId !== null ? 'Editar producto' : 'Nuevo producto' }}
                </h3>
                <button
                  class="w-8 h-8 rounded-full bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-500 transition-colors"
                  @click="closeModal">✕</button>
              </div>

              <!-- Cuerpo scrolleable -->
              <div class="overflow-y-auto flex-1 px-6 py-5 space-y-4">

                <!-- Nombre -->
                <div class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">Nombre <span class="text-red-400">*</span></label>
                  <input v-model="form.name" type="text" placeholder="Ej. Caramel Macchiato"
                    class="w-full px-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all"
                    :class="formErrors.name ? 'border-red-300 bg-red-50' : 'border-stone-200'" />
                  <p v-if="formErrors.name" class="text-xs text-red-500">{{ formErrors.name }}</p>
                </div>

                <!-- Descripción -->
                <div class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">Descripción <span
                      class="text-red-400">*</span></label>
                  <textarea v-model="form.description" rows="2" placeholder="Describe el producto brevemente..."
                    class="w-full px-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent transition-all resize-none"
                    :class="formErrors.description ? 'border-red-300 bg-red-50' : 'border-stone-200'" />
                  <p v-if="formErrors.description" class="text-xs text-red-500">{{ formErrors.description }}</p>
                </div>

                <!-- Categoría -->
                <div class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">Categoría</label>
                  <select v-model="form.category"
                    class="w-full px-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400">
                    <option v-for="cat in store.availableCategories" :key="cat" :value="cat">
                      {{ categoryEmoji[cat] }} {{ cat }}
                    </option>
                  </select>
                </div>

                <!-- Tipo de precio -->
                <div class="space-y-2">
                  <label class="text-sm font-semibold text-stone-700">Tipo de precio</label>
                  <div class="grid grid-cols-3 gap-2">
                    <button type="button" class="py-2.5 text-xs font-semibold rounded-xl border-2 transition-all"
                      :class="form.priceMode === 'single' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-stone-200 text-stone-600 hover:border-stone-300'"
                      @click="form.priceMode = 'single'">
                      💰 Precio fijo
                    </button>
                    <button type="button" class="py-2.5 text-xs font-semibold rounded-xl border-2 transition-all"
                      :class="form.priceMode === 'ch_gr' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-stone-200 text-stone-600 hover:border-stone-300'"
                      @click="form.priceMode = 'ch_gr'">
                      📏 CH / GR
                    </button>
                    <button type="button" class="py-2.5 text-xs font-semibold rounded-xl border-2 transition-all"
                      :class="form.priceMode === 'affogato' ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-stone-200 text-stone-600 hover:border-stone-300'"
                      @click="form.priceMode = 'affogato'">
                      🍦 Único
                    </button>
                  </div>
                </div>

                <!-- Campos de precio según modo -->
                <div v-if="form.priceMode === 'single'" class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">Precio ($) <span
                      class="text-red-400">*</span></label>
                  <div class="relative">
                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-semibold">$</span>
                    <input v-model.number="form.priceSingle" type="number" min="0" step="5"
                      class="w-full pl-8 pr-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
                      :class="formErrors.price ? 'border-red-300 bg-red-50' : 'border-stone-200'" />
                  </div>
                </div>

                <div v-if="form.priceMode === 'ch_gr'" class="grid grid-cols-2 gap-3">
                  <div class="space-y-1.5">
                    <label class="text-sm font-semibold text-stone-700">Precio CH ($) <span
                        class="text-red-400">*</span></label>
                    <div class="relative">
                      <span
                        class="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-xs font-semibold">$</span>
                      <input v-model.number="form.priceCH" type="number" min="0" step="5"
                        class="w-full pl-7 pr-3 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400" />
                    </div>
                  </div>
                  <div class="space-y-1.5">
                    <label class="text-sm font-semibold text-stone-700">Precio GR ($) <span
                        class="text-red-400">*</span></label>
                    <div class="relative">
                      <span
                        class="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-xs font-semibold">$</span>
                      <input v-model.number="form.priceGR" type="number" min="0" step="5"
                        class="w-full pl-7 pr-3 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400" />
                    </div>
                  </div>
                </div>

                <div v-if="form.priceMode === 'affogato'" class="space-y-1.5">
                  <label class="text-sm font-semibold text-stone-700">Precio único ($) <span
                      class="text-red-400">*</span></label>
                  <div class="relative">
                    <span class="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-semibold">$</span>
                    <input v-model.number="form.priceAff" type="number" min="0" step="5"
                      class="w-full pl-8 pr-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400" />
                  </div>
                </div>

                <p v-if="formErrors.price" class="text-xs text-red-500">{{ formErrors.price }}</p>

                <!-- Stock y badge -->
                <div class="grid grid-cols-2 gap-3">
                  <div class="space-y-1.5">
                    <label class="text-sm font-semibold text-stone-700">Stock</label>
                    <input v-model.number="form.stock" type="number" min="0"
                      class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400" />
                  </div>
                  <div class="space-y-1.5">
                    <label class="text-sm font-semibold text-stone-700">Badge <span
                        class="text-stone-400 font-normal">(ej. ⭐)</span></label>
                    <input v-model="form.badge" type="text" placeholder="⭐ 🌶️ 🔥"
                      class="w-full px-4 py-2.5 text-sm border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400" />
                  </div>
                </div>

                <!-- Disponibilidad -->
                <div class="flex items-center justify-between px-4 py-3 bg-stone-50 rounded-xl">
                  <div>
                    <p class="text-sm font-semibold text-stone-700">Visible en el menú</p>
                    <p class="text-xs text-stone-400">Los clientes podrán pedirlo</p>
                  </div>
                  <div class="relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-200"
                    :class="form.isAvailable ? 'bg-orange-500' : 'bg-stone-300'"
                    @click="form.isAvailable = !form.isAvailable">
                    <div class="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200"
                      :class="form.isAvailable ? 'translate-x-5' : 'translate-x-0.5'"></div>
                  </div>
                </div>

              </div>

              <!-- Footer con botones -->
              <div class="flex gap-3 px-6 py-4 border-t border-stone-100 shrink-0">
                <button type="button"
                  class="flex-1 py-3 text-sm font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
                  @click="closeModal">
                  Cancelar
                </button>
                <button
                  class="flex-1 py-3 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 disabled:opacity-60 rounded-xl transition-colors flex items-center justify-center gap-2"
                  :disabled="isSaving" @click="saveProduct">
                  <svg v-if="isSaving" class="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {{ isSaving ? 'Guardando...' : editingId !== null ? 'Guardar cambios' : 'Crear producto' }}
                </button>
              </div>

            </div>
          </Transition>
        </div>
      </Transition>
    </Teleport>

    <!-- ─── MODAL ELIMINAR ────────────────────────────────────────────────────── -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="deleteConfirmId !== null" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          @click.self="deleteConfirmId = null">
          <div class="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div class="px-6 py-5 text-center">
              <div class="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center text-2xl mx-auto mb-4">⚠️
              </div>
              <h3 class="font-bold text-stone-800 text-lg mb-1">¿Eliminar producto?</h3>
              <p class="text-sm text-stone-500">{{store.products.find(p => p.id === deleteConfirmId)?.name}}</p>
              <p class="text-xs text-stone-400 mt-1">Esta acción no se puede deshacer</p>
            </div>
            <div class="flex gap-3 px-6 pb-6">
              <button
                class="flex-1 py-3 text-sm font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors"
                @click="deleteConfirmId = null">Cancelar</button>
              <button
                class="flex-1 py-3 text-sm font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors"
                @click="deleteProduct">Eliminar</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

  </div>
</template>