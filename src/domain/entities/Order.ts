import type { OrderStatus, PaymentStatus, OrderSource, OrderItem } from '@/shared/types'

export interface Order {
  id: string
  orderNumber: string
  customerId: string
  items: OrderItem[]
  subtotal: number
  deliveryCharge: number
  totalAmount: number
  deliveryAddress: string
  status: OrderStatus
  paymentStatus: PaymentStatus
  source: OrderSource
  razorpayPaymentLinkUrl?: string
  createdAt: string
  updatedAt: string
}
