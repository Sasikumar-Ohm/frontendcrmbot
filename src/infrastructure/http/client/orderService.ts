import { apiClient } from '@/shared/lib/axios'
import type { Page, OrderResponse, OrderStatus } from '@/shared/types'

export interface OrderFilters {
  status?: string
  from?: string
  to?: string
  page?: number
  size?: number
  sort?: string
}

export const orderService = {
  getAll: (filters: OrderFilters) =>
    apiClient.get<Page<OrderResponse>>('/client/orders', { params: filters }).then(r => r.data),

  updateStatus: (id: string, status: OrderStatus) =>
    apiClient.put<OrderResponse>(`/client/orders/${id}/status`, { status }).then(r => r.data),

  exportCsv: () =>
    apiClient.get('/client/orders/export', { responseType: 'blob' }).then(r => r.data as Blob),
}
