import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { productsService } from '@/services/products.service'
import type { Product } from '@/types/product.types'

// Tipos para el store
export type ProductPrice = number | { ch?: number; gr?: number } | { single?: number }
export type { Product }

export const useProductsStore = defineStore('products', () => {
  const products = ref<Product[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // Categorías disponibles (hardcodeadas para este ejemplo)
  const availableCategories = computed(() => [
    'Café Caliente',
    'Sin Café Caliente',
    'Café + Alcohol',
    'Frío/Frappé Café',
    'Frío/Frappé Sin Café',
    'Tés',
    'Tisanas',
    'Smoothies',
    'Otras Bebidas',
    'Crepas Dulces',
    'Crepas Saladas',
    'Bocadillos y Postres',
  ])

  // Cargar todos los productos
  async function fetchProducts() {
    isLoading.value = true
    error.value = null
    try {
      const res = await productsService.getAll()
      products.value = res.results || []
    } catch (e: unknown) {
      error.value = (e as Error).message || 'Error al cargar productos'
    } finally {
      isLoading.value = false
    }
  }

  // Agregar producto
  async function addProduct(data: {
    name: string
    description: string
    price: ProductPrice
    categoryName: string
    isAvailable: boolean
    stock: number
    badge?: string
  }) {
    try {
      const categoryId = 1
      const priceValue = typeof data.price === 'number' ? data.price : (data.price as any).ch || (data.price as any).single || 0
      const newProduct = await productsService.create({
        name: data.name,
        description: data.description,
        price: priceValue,
        categoryId,
        isAvailable: data.isAvailable,
        stock: data.stock,
      })
      products.value.push(newProduct)
    } catch (e: unknown) {
      error.value = (e as Error).message || 'Error al crear producto'
      throw e
    }
  }

  // Actualizar producto
  async function updateProduct(
    id: number,
    data: {
      name: string
      description: string
      price: ProductPrice
      categoryName: string
      isAvailable: boolean
      stock: number
      badge?: string
    },
  ) {
    try {
      const categoryId = 1
      const priceValue = typeof data.price === 'number' ? data.price : (data.price as any).ch || (data.price as any).single || 0
      const updated = await productsService.update(id, {
        name: data.name,
        description: data.description,
        price: priceValue,
        categoryId,
        isAvailable: data.isAvailable,
        stock: data.stock,
      })
      const idx = products.value.findIndex((p) => p.id === id)
      if (idx !== -1) products.value[idx] = updated
    } catch (e: unknown) {
      error.value = (e as Error).message || 'Error al actualizar producto'
      throw e
    }
  }

  // Eliminar producto
  async function deleteProduct(id: number) {
    try {
      await productsService.delete(id)
      products.value = products.value.filter((p) => p.id !== id)
    } catch (e: unknown) {
      error.value = (e as Error).message || 'Error al eliminar producto'
      throw e
    }
  }

  // Alternar disponibilidad
  async function toggleAvailability(id: number) {
    const product = products.value.find((p) => p.id === id)
    if (!product) return
    try {
      const updated = await productsService.toggleAvailability(id, !product.isAvailable)
      const idx = products.value.findIndex((p) => p.id === id)
      if (idx !== -1) products.value[idx] = updated
    } catch (e: unknown) {
      error.value = (e as Error).message || 'Error al cambiar disponibilidad'
      throw e
    }
  }

  return {
    products,
    isLoading,
    error,
    availableCategories,
    fetchProducts,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleAvailability,
  }
})
