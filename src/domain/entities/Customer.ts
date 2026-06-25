export interface Customer {
  id: string
  waId: string
  name: string
  phone: string
  totalOrders: number
  totalSpent: number
  lastOrderAt?: string
  optedOut: boolean
  createdAt: string
}

export interface CustomerDetail {
  customer: Customer
  orders: import('./Order').Order[]
}
