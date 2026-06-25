import { useState } from 'react'
import { Download, ExternalLink, ShoppingCart } from 'lucide-react'
import { useOrders, useOrderFilters, useUpdateOrderStatus, useExportOrders } from '@/presentation/hooks/client/useOrders'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Select } from '@/presentation/components/ui/Select'
import { Modal } from '@/presentation/components/ui/Modal'
import { Pagination } from '@/presentation/components/ui/Pagination'
import { TableSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { formatCurrency, formatDate } from '@/shared/lib/utils'
import type { OrderResponse, OrderStatus } from '@/shared/types'

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'DISPATCHED', label: 'Dispatched' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

const UPDATE_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'DISPATCHED', label: 'Dispatched' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

const statusVariant = (s: string) => {
  const m: Record<string, 'yellow' | 'blue' | 'purple' | 'green' | 'red'> = {
    PENDING: 'yellow', CONFIRMED: 'blue', DISPATCHED: 'purple', DELIVERED: 'green', CANCELLED: 'red',
  }
  return m[s] ?? 'grey'
}

const paymentVariant = (s: string) => {
  const m: Record<string, 'green' | 'yellow' | 'red' | 'grey'> = {
    PAID: 'green', PENDING: 'yellow', FAILED: 'red', REFUNDED: 'grey',
  }
  return m[s] ?? 'grey'
}

export function OrderDetailModal({ order, onClose }: { order: OrderResponse; onClose: () => void }) {
  const [newStatus, setNewStatus] = useState<OrderStatus>(order.status)
  const { mutate: saveStatus, isPending } = useUpdateOrderStatus()

  const statusFlow = ['PENDING', 'CONFIRMED', 'DISPATCHED', 'DELIVERED']
  const currentIdx = statusFlow.indexOf(order.status)

  return (
    <Modal open onClose={onClose} title={`Order #${order.orderNumber}`} size="lg">
      <div className="space-y-5">
        {/* Status flow */}
        <div className="flex items-center gap-1">
          {statusFlow.map((s, i) => (
            <div key={s} className="flex flex-col items-center flex-1">
              <div className={`h-2 w-full rounded-full ${i <= currentIdx ? 'bg-brand-500' : 'bg-slate-200'}`} />
              <span className="text-[10px] text-slate-500 mt-1">{s}</span>
            </div>
          ))}
        </div>

        {/* Items */}
        <div className="rounded-xl border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Item</th>
                <th className="text-center px-4 py-3 font-semibold text-slate-600">Qty</th>
                <th className="text-right px-4 py-3 font-semibold text-slate-600">Price</th>
                <th className="text-right px-4 py-3 font-semibold text-slate-600">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {order.itemsJson.map((item, i) => (
                <tr key={i}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-800">{item.name}</p>
                    <p className="text-xs text-slate-400">{item.productCode}</p>
                  </td>
                  <td className="px-4 py-3 text-center text-slate-600">{item.qty}</td>
                  <td className="px-4 py-3 text-right text-slate-600">{formatCurrency(item.price)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-800">{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 border-t border-slate-100">
              <tr>
                <td colSpan={3} className="px-4 py-2 text-right text-sm text-slate-500">Subtotal</td>
                <td className="px-4 py-2 text-right text-sm font-semibold">{formatCurrency(order.subtotal)}</td>
              </tr>
              <tr>
                <td colSpan={3} className="px-4 py-2 text-right text-sm text-slate-500">Delivery</td>
                <td className="px-4 py-2 text-right text-sm font-semibold">{formatCurrency(order.deliveryCharge)}</td>
              </tr>
              <tr>
                <td colSpan={3} className="px-4 py-2 text-right font-semibold text-slate-900">Total</td>
                <td className="px-4 py-2 text-right font-bold text-brand-500">{formatCurrency(order.totalAmount)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-400 mb-1">Delivery Address</p>
            <p className="text-slate-700 font-medium leading-relaxed">{order.deliveryAddress || '—'}</p>
          </div>
          <div>
            <p className="text-slate-400 mb-1">Payment Status</p>
            <Badge variant={paymentVariant(order.paymentStatus)} dot>{order.paymentStatus}</Badge>
          </div>
        </div>

        {order.razorpayPaymentLinkUrl && (
          <a href={order.razorpayPaymentLinkUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-brand-500 hover:text-brand-700 font-medium">
            <ExternalLink className="h-4 w-4" />View Payment Link
          </a>
        )}

        <div className="flex items-end gap-3 pt-2 border-t border-slate-100">
          <Select
            label="Update Status"
            value={newStatus}
            onChange={v => setNewStatus(v as OrderStatus)}
            options={UPDATE_STATUS_OPTIONS}
            className="flex-1"
          />
          <Button
            onClick={() => saveStatus({ id: order.id, status: newStatus }, { onSuccess: onClose })}
            loading={isPending}
            disabled={newStatus === order.status}
          >
            Save Status
          </Button>
        </div>
      </div>
    </Modal>
  )
}

export function OrdersPage() {
  const { filters, setStatus, setDateRange, setPage, reset } = useOrderFilters()
  const { data, isLoading } = useOrders()
  const { mutate: exportCsv, isPending: exporting } = useExportOrders()
  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Orders</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage and track all orders</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => exportCsv()} loading={exporting}>
          <Download className="h-4 w-4" />Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="w-44">
            <Select label="Status" value={filters.status} onChange={setStatus} options={STATUS_OPTIONS} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">From</label>
            <input type="date" value={filters.from}
              onChange={e => setDateRange(e.target.value, filters.to)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">To</label>
            <input type="date" value={filters.to}
              onChange={e => setDateRange(filters.from, e.target.value)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
          {(filters.status || filters.from || filters.to) && (
            <Button variant="ghost" size="sm" onClick={reset}>Clear filters</Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? <TableSkeleton rows={8} cols={7} /> : !data?.content?.length ? (
          <EmptyState icon={<ShoppingCart className="h-10 w-10" />} title="No orders yet" message="Orders placed via WhatsApp will appear here" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100">
                  <tr>
                    {['Order #', 'Customer', 'Items', 'Total', 'Status', 'Payment', 'Date'].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.content.map(order => (
                    <tr key={order.id} onClick={() => setSelectedOrder(order)} className="hover:bg-slate-50 cursor-pointer transition-colors">
                      <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">#{order.orderNumber}</td>
                      <td className="px-4 py-3.5 text-slate-500 font-mono text-xs">{order.customerId.slice(0, 12)}…</td>
                      <td className="px-4 py-3.5 text-slate-600 max-w-[200px]">
                        <p className="truncate">{order.itemsJson.map(i => i.name).join(', ')}</p>
                        <p className="text-xs text-slate-400">{order.itemsJson.length} item{order.itemsJson.length !== 1 ? 's' : ''}</p>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900 whitespace-nowrap">{formatCurrency(order.totalAmount)}</td>
                      <td className="px-4 py-3.5"><Badge variant={statusVariant(order.status)} dot>{order.status}</Badge></td>
                      <td className="px-4 py-3.5"><Badge variant={paymentVariant(order.paymentStatus)}>{order.paymentStatus}</Badge></td>
                      <td className="px-4 py-3.5 text-slate-500 text-xs whitespace-nowrap">{formatDate(order.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 px-2">
              <Pagination page={data.number} totalPages={data.totalPages} totalElements={data.totalElements} size={data.size} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      {selectedOrder && <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />}
    </div>
  )
}
