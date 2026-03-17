export interface Category {
  id: number
  name: string
  slug: string
  isActive: boolean
}

export interface Product {
  id: number
  name: string
  description: string
  price: number
  imageUrl: string | null
  category: Category
  isAvailable: boolean
  stock: number
  createdAt: string
  updatedAt: string
}

export interface ProductFormData {
  name: string
  description: string
  price: number
  categoryId: number
  isAvailable: boolean
  stock: number
  image?: File
}