import { orderService, type OrderFilters } from '@/infrastructure/http/client/orderService'
import { downloadBlob } from '@/shared/lib/utils'
import type { OrderStatus } from '@/shared/types'

export async function getOrdersUseCase(filters: OrderFilters) {
  return orderService.getAll(filters)
}

export async function updateOrderStatusUseCase(id: string, status: OrderStatus) {
  if (!id) throw new Error('Order ID is required')
  return orderService.updateStatus(id, status)
}

export async function exportOrdersUseCase() {
  const blob = await orderService.exportCsv()
  downloadBlob(blob, `orders-${new Date().toISOString().slice(0, 10)}.csv`)
}
