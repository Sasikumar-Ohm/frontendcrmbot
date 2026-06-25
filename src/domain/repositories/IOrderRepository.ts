import type { Order } from '@/domain/entities/Order'
import type { Page, OrderStatus } from '@/shared/types'

export interface OrderFilters {
  status?: OrderStatus
  from?: string
  to?: string
  page?: number
  size?: number
}

export interface IOrderRepository {
  findAll(filters: OrderFilters): Promise<Page<Order>>
  updateStatus(id: string, status: OrderStatus): Promise<Order>
  exportCsv(): Promise<Blob>
}
