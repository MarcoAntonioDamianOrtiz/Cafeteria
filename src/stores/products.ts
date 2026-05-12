import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { productsService } from '@/services/products.service'
import type { Product } from '@/types/product.types'

export type ProductPrice = number | { ch?: number; gr?: number } | { single?: number }
export type { Product }

export const useProductsStore = defineStore('products', () => {
  const products = ref<Product[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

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

  async function addProduct(data: {
    name: string
    description: string
    price: ProductPrice
    categoryName: string
    isAvailable: boolean
    stock: number
    badge?: string
  }) {
    error.value = null
    try {
      // categoryId = 1 como placeholder hasta que el backend exponga /api/categories/
      const categoryId = 1
      const priceValue = typeof data.price === 'number'
        ? data.price
        : (data.price as { ch?: number; single?: number }).ch
          ?? (data.price as { single?: number }).single
          ?? 0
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
    error.value = null
    try {
      const categoryId = 1
      const priceValue = typeof data.price === 'number'
        ? data.price
        : (data.price as { ch?: number; single?: number }).ch
          ?? (data.price as { single?: number }).single
          ?? 0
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

  async function deleteProduct(id: number) {
    error.value = null
    try {
      await productsService.delete(id)
      products.value = products.value.filter((p) => p.id !== id)
    } catch (e: unknown) {
      error.value = (e as Error).message || 'Error al eliminar producto'
      throw e
    }
  }

  async function toggleAvailability(id: number) {
    const product = products.value.find((p) => p.id === id)
    if (!product) return
    error.value = null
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