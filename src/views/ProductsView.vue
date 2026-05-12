<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { productsService } from '@/services/products.service'

const router = useRouter()

interface Category {
  id: number; name: string; slug: string; isActive: boolean
}
interface Product {
  id: number; name: string; description: string
  price: number
  imageUrl: string | null; category: Category
  isAvailable: boolean; stock: number
  createdAt: string; updatedAt: string
}

const products = ref<Product[]>([])
const isLoading = ref(true)
const errorMsg = ref<string | null>(null)
const searchQuery = ref('')
const showOnlyAvailable = ref(false)
const deleteConfirmId = ref<number | null>(null)
const activeCategory = ref('Todos')
const categories = ref<string[]>(['Todos'])

const filteredProducts = computed(() =>
  products.value.filter(p => {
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

async function fetchProducts() {
  isLoading.value = true
  errorMsg.value = null
  try {
    const data = await productsService.getAll()
    products.value = data.results ?? []
    const cats = [...new Set(products.value.map(p => p.category.name))]
    categories.value = ['Todos', ...cats]
  } catch (err: unknown) {
    console.error('Error al cargar productos:', err)
    errorMsg.value = 'No se pudo cargar la lista de productos. Verifica la conexión con el servidor.'
  } finally {
    isLoading.value = false
  }
}

async function toggleAvailability(product: Product) {
  try {
    const updated = await productsService.toggleAvailability(product.id, !product.isAvailable)
    const idx = products.value.findIndex(p => p.id === product.id)
    if (idx !== -1) products.value[idx] = updated
  } catch (err) {
    console.error('Error al actualizar disponibilidad:', err)
  }
}

async function deleteProduct() {
  if (deleteConfirmId.value === null) return
  try {
    await productsService.delete(deleteConfirmId.value)
    products.value = products.value.filter(p => p.id !== deleteConfirmId.value)
    deleteConfirmId.value = null
  } catch (err) {
    console.error('Error al eliminar producto:', err)
  }
}

function openCreate() { router.push('/products/new') }
function openEdit(product: Product) { router.push(`/products/${product.id}/edit`) }

onMounted(() => {
  fetchProducts()
})
</script>

<template>
  <div class="space-y-5">

    <!-- BARRA SUPERIOR -->
    <div class="flex flex-col sm:flex-row gap-3">
      <div class="relative flex-1">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm">🔍</span>
        <input
          v-model="searchQuery" type="text"
          placeholder="Buscar producto por nombre o descripción..."
          class="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent"
        />
      </div>
      <button
        class="flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border transition-all"
        :class="showOnlyAvailable ? 'bg-green-500 text-white border-green-500 shadow-sm' : 'bg-white text-stone-600 border-stone-200 hover:border-orange-300'"
        @click="showOnlyAvailable = !showOnlyAvailable"
      >
        <span>{{ showOnlyAvailable ? '✅' : '👁' }}</span>
        <span class="hidden sm:inline">{{ showOnlyAvailable ? 'Disponibles' : 'Ver todos' }}</span>
      </button>
      <button
        class="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl transition-colors shadow-sm shadow-orange-200"
        @click="openCreate"
      >
        <span>+</span> Nuevo producto
      </button>
    </div>

    <!-- Error -->
    <div v-if="errorMsg" class="flex items-center gap-3 px-5 py-4 bg-red-50 border border-red-200 rounded-2xl">
      <span class="text-red-500 text-xl">⚠️</span>
      <div>
        <p class="text-sm font-semibold text-red-700">Error al cargar</p>
        <p class="text-xs text-red-500">{{ errorMsg }}</p>
      </div>
      <button class="ml-auto text-sm font-medium text-red-600 hover:text-red-800 transition-colors" @click="fetchProducts">
        Reintentar
      </button>
    </div>

    <!-- Cargando -->
    <div v-if="isLoading" class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden animate-pulse">
      <div class="p-6 space-y-4">
        <div v-for="i in 5" :key="i" class="flex items-center gap-4">
          <div class="w-10 h-10 rounded-xl bg-stone-100"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-stone-100 rounded-full w-1/3"></div>
            <div class="h-3 bg-stone-100 rounded-full w-1/2"></div>
          </div>
          <div class="h-4 bg-stone-100 rounded-full w-16"></div>
        </div>
      </div>
    </div>

    <template v-else-if="!errorMsg">
      <!-- CONTADORES -->
      <div class="flex items-center gap-2 text-sm text-stone-500">
        <span class="font-semibold text-stone-800">{{ totalCount }}</span> productos encontrados ·
        <span class="text-green-600 font-semibold">{{ availableCount }}</span> disponibles
      </div>

      <!-- FILTROS por categoría -->
      <div v-if="categories.length > 1" class="flex flex-wrap gap-2">
        <button
          v-for="cat in categories" :key="cat"
          class="px-3 py-1.5 text-sm font-medium rounded-xl transition-all duration-200"
          :class="activeCategory === cat
            ? 'bg-orange-500 text-white shadow-sm shadow-orange-200'
            : 'bg-white text-stone-600 border border-stone-200 hover:border-orange-300'"
          @click="activeCategory = cat"
        >
          {{ cat }}
        </button>
      </div>

      <!-- SIN PRODUCTOS -->
      <div v-if="filteredProducts.length === 0" class="empty-state">
        <p class="empty-state__icon">📦</p>
        <p class="empty-state__title">
          {{ products.length === 0 ? 'No hay productos registrados' : 'No hay productos que coincidan' }}
        </p>
        <p class="empty-state__sub">
          {{ products.length === 0 ? 'Crea tu primer producto con el botón de arriba' : 'Intenta cambiar los filtros o la búsqueda' }}
        </p>
      </div>

      <!-- TABLA -->
      <div v-else class="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead>
              <tr class="bg-stone-50 border-b border-stone-100">
                <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Producto</th>
                <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden md:table-cell">Categoría</th>
                <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Precio</th>
                <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3 hidden sm:table-cell">Estado</th>
                <th class="text-left text-xs font-semibold text-stone-400 uppercase tracking-wide px-6 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-stone-50">
              <tr v-for="product in filteredProducts" :key="product.id" class="hover:bg-orange-50/40 transition-colors">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 bg-orange-50 border border-orange-100 overflow-hidden">
                      <img v-if="product.imageUrl" :src="product.imageUrl" :alt="product.name" class="w-full h-full object-cover" />
                      <span v-else>☕</span>
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-stone-800 leading-tight">{{ product.name }}</p>
                      <p class="text-xs text-stone-400 mt-0.5 max-w-xs truncate">{{ product.description }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 hidden md:table-cell">
                  <span class="inline-flex items-center gap-1 text-xs font-medium text-stone-600 bg-stone-100 px-2.5 py-1 rounded-full">
                    {{ product.category.name }}
                  </span>
                </td>
                <td class="px-6 py-4">
                  <p class="text-sm font-bold text-stone-800">${{ product.price.toFixed(2) }}</p>
                </td>
                <td class="px-6 py-4 hidden sm:table-cell">
                  <div
                    class="flex items-center gap-2 w-fit px-3 py-1.5 rounded-xl cursor-pointer transition-all select-none"
                    :class="product.isAvailable ? 'bg-green-100 hover:bg-green-200' : 'bg-stone-100 hover:bg-stone-200'"
                    @click="toggleAvailability(product)"
                  >
                    <span class="w-2 h-2 rounded-full" :class="product.isAvailable ? 'bg-green-500' : 'bg-stone-400'"></span>
                    <span class="text-xs font-semibold" :class="product.isAvailable ? 'text-green-700' : 'text-stone-500'">
                      {{ product.isAvailable ? 'Disponible' : 'No disponible' }}
                    </span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="flex items-center gap-2">
                    <button class="px-3 py-1.5 text-xs font-semibold text-orange-600 border border-orange-200 hover:bg-orange-50 rounded-lg transition-colors" @click="openEdit(product)">Editar</button>
                    <button class="px-3 py-1.5 text-xs font-semibold text-red-500 border border-red-200 hover:bg-red-50 rounded-lg transition-colors" @click="deleteConfirmId = product.id">✕</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- MODAL ELIMINAR -->
    <Teleport to="body">
      <Transition name="fade">
        <div v-if="deleteConfirmId !== null" class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" @click.self="deleteConfirmId = null">
          <div class="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <div class="px-6 py-5 text-center">
              <div class="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center text-2xl mx-auto mb-4">⚠️</div>
              <h3 class="font-bold text-stone-800 text-lg mb-1">¿Eliminar producto?</h3>
              <p class="text-sm text-stone-500">{{ products.find(p => p.id === deleteConfirmId)?.name }}</p>
              <p class="text-xs text-stone-400 mt-1">Esta acción no se puede deshacer</p>
            </div>
            <div class="flex gap-3 px-6 pb-6">
              <button class="flex-1 py-3 text-sm font-semibold text-stone-600 bg-stone-100 hover:bg-stone-200 rounded-xl transition-colors" @click="deleteConfirmId = null">Cancelar</button>
              <button class="flex-1 py-3 text-sm font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors" @click="deleteProduct">Eliminar</button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

  </div>
</template>