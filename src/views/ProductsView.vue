<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'        // ← agrega esto
import type { Product } from '@/types/product.types'

const router = useRouter()                     // ← agrega esto

// Datos mock — todo esto se queda igual
const products = ref<Product[]>([
  {
    id: 1, name: 'Caramel Macchiato', description: 'Espresso con leche vaporizada y caramelo', price: 32.00,
    imageUrl: null, isAvailable: true, stock: 10, createdAt: '', updatedAt: '',
    category: { id: 1, name: 'Bebidas Calientes', slug: 'bebidas-calientes', isActive: true },
  },
  {
    id: 2, name: 'Latte Cremoso', description: 'Café con leche cremosa y espuma suave', price: 27.50,
    imageUrl: null, isAvailable: true, stock: 8, createdAt: '', updatedAt: '',
    category: { id: 1, name: 'Bebidas Calientes', slug: 'bebidas-calientes', isActive: true },
  },
  {
    id: 3, name: 'Frappé Moka', description: 'Bebida fría de chocolate y café con crema', price: 38.00,
    imageUrl: null, isAvailable: true, stock: 6, createdAt: '', updatedAt: '',
    category: { id: 2, name: 'Bebidas Frías', slug: 'bebidas-frias', isActive: true },
  },
  {
    id: 4, name: 'Espresso Clásico', description: 'Café espresso doble concentrado', price: 22.00,
    imageUrl: null, isAvailable: false, stock: 0, createdAt: '', updatedAt: '',
    category: { id: 1, name: 'Bebidas Calientes', slug: 'bebidas-calientes', isActive: true },
  },
  {
    id: 5, name: 'Croissant de Almendra', description: 'Croissant horneado relleno de crema de almendra', price: 23.00,
    imageUrl: null, isAvailable: true, stock: 5, createdAt: '', updatedAt: '',
    category: { id: 3, name: 'Comida', slug: 'comida', isActive: true },
  },
  {
    id: 6, name: 'Muffin de Arándano', description: 'Muffin esponjoso con arándanos frescos', price: 18.50,
    imageUrl: null, isAvailable: true, stock: 4, createdAt: '', updatedAt: '',
    category: { id: 3, name: 'Comida', slug: 'comida', isActive: true },
  },
])

const categories = ['Todos', 'Bebidas Calientes', 'Bebidas Frías', 'Comida']
const activeCategory = ref('Todos')
const searchQuery = ref('')
const showOnlyAvailable = ref(false)
const deleteConfirmId = ref<number | null>(null)

const categoryEmoji: Record<string, string> = {
  'Bebidas Calientes': '☕',
  'Bebidas Frías':     '🧋',
  'Comida':            '🥐',
}

const filteredProducts = computed(() => {
  return products.value.filter((p) => {
    const matchesCategory = activeCategory.value === 'Todos' || p.category.name === activeCategory.value
    const matchesSearch = searchQuery.value === '' ||
      p.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesAvailable = !showOnlyAvailable.value || p.isAvailable
    return matchesCategory && matchesSearch && matchesAvailable
  })
})

// ← ESTAS DOS FUNCIONES CAMBIAN, navegan a la página dedicada
function openCreate() {
  router.push('/products/new')
}

function openEdit(product: Product) {
  router.push(`/products/${product.id}/edit`)
}

function toggleAvailability(product: Product) {
  product.isAvailable = !product.isAvailable
}

function confirmDelete(id: number) {
  deleteConfirmId.value = id
}

function deleteProduct() {
  if (deleteConfirmId.value === null) return
  products.value = products.value.filter(p => p.id !== deleteConfirmId.value)
  deleteConfirmId.value = null
}
</script>