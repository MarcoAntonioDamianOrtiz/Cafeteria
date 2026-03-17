import type { OrderStatus } from './api.types'
import type { Product } from './product.types'

export interface OrderItem {
  id: number
  product: Product
  quantity: number
  unitPrice: number
  subtotal: number
  notes: string
}

export interface Order {
  id: number
  orderNumber: string
  status: OrderStatus
  items: OrderItem[]
  total: number
  customerName: string
  customerPhone: string
  deliveryAddress: string | null
  isDelivery: boolean
  notes: string
  createdAt: string
  updatedAt: string
}