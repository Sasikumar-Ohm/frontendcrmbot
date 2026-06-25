import { useState } from 'react'
import { TrendingUp, ShoppingCart, Clock, Users, Package, ArrowUpRight } from 'lucide-react'
import { useDashboard } from '@/presentation/hooks/client/useDashboard'
import { useRecentOrders } from '@/presentation/hooks/client/useOrders'
import { Badge } from '@/presentation/components/ui/Badge'
import { CardSkeleton, Skeleton } from '@/presentation/components/ui/Skeleton'
import { formatCurrency, formatDate } from '@/shared/lib/utils'
import type { OrderResponse } from '@/shared/types'
import { OrderDetailModal } from './OrdersPage'

function StatCard({ label, value, icon, color, subtitle }: {
  label: string; value: string; icon: React.ReactNode; color: string; subtitle?: string
}) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>{icon}</div>
      </div>
      <p className="text-2xl font-bold text-slate-900 mb-1">{value}</p>
      {subtitle && <p className="text-xs text-slate-400">{subtitle}</p>}
    </div>
  )
}

const statusVariant = (s: string) => {
  const m: Record<string, 'yellow' | 'blue' | 'purple' | 'green' | 'red'> = {
    PENDING: 'yellow', CONFIRMED: 'blue', DISPATCHED: 'purple', DELIVERED: 'green', CANCELLED: 'red',
  }
  return m[s] ?? 'grey'
}

export function DashboardPage() {
  const { data, isLoading } = useDashboard()
  const { data: recentData, isLoading: recentLoading } = useRecentOrders()
  const recentOrders = recentData?.content ?? []
  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-400 mt-0.5">Today's overview of your store</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {isLoading ? Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />) : (
          <>
            <StatCard label="Today's Revenue" value={formatCurrency(data?.todayRevenue ?? 0)} icon={<TrendingUp className="h-5 w-5 text-brand-500" />} color="bg-brand-50" subtitle="Across all orders" />
            <StatCard label="Today's Orders" value={String(data?.todayOrders ?? 0)} icon={<ShoppingCart className="h-5 w-5 text-brand-500" />} color="bg-brand-50" subtitle="New orders today" />
            <StatCard label="Pending Orders" value={String(data?.pendingOrders ?? 0)} icon={<Clock className="h-5 w-5 text-yellow-600" />} color="bg-yellow-50" subtitle="Awaiting action" />
            <StatCard label="Total Customers" value={String(data?.totalCustomers ?? 0)} icon={<Users className="h-5 w-5 text-purple-600" />} color="bg-purple-50" subtitle="All time" />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent orders */}
        <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-900">Recent Orders</h2>
            <a href="/dashboard/orders" className="flex items-center gap-1 text-xs text-brand-500 hover:text-brand-700 font-medium">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
          {recentLoading ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="h-4 w-24" /><Skeleton className="h-4 flex-1" /><Skeleton className="h-4 w-20" /><Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-50">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Order</th>
                    <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Total</th>
                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {recentOrders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-sm text-slate-400">No recent orders</td>
                    </tr>
                  ) : recentOrders.map(order => (
                    <tr key={order.id} onClick={() => setSelectedOrder(order)}
                      className="hover:bg-slate-50/60 cursor-pointer transition-colors">
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-slate-800">#{order.orderNumber}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={statusVariant(order.status)}>{order.status}</Badge>
                      </td>
                      <td className="px-6 py-3.5 text-right font-semibold text-slate-700">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-6 py-3.5 text-right text-xs text-slate-400 whitespace-nowrap">
                        {formatDate(order.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Top products */}
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-900">Top Products</h2>
          </div>
          <div className="p-4 space-y-2">
            {isLoading ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 p-2">
                <Skeleton className="h-8 w-8 rounded-lg" />
                <div className="flex-1 space-y-1.5"><Skeleton className="h-3 w-3/4" /><Skeleton className="h-3 w-1/2" /></div>
              </div>
            )) : data?.topProducts?.length ? data.topProducts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-slate-50 transition-colors">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                  {p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="h-8 w-8 rounded-lg object-cover" /> : <Package className="h-4 w-4 text-slate-400" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{p.name}</p>
                  <p className="text-xs text-slate-400">{p.totalSold} sold</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-slate-700">{formatCurrency(p.price)}</p>
                  <span className="flex h-5 w-5 ml-auto items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">{i + 1}</span>
                </div>
              </div>
            )) : (
              <div className="flex flex-col items-center justify-center py-8 text-slate-400">
                <Package className="h-8 w-8 mb-2" />
                <p className="text-sm">No products yet</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedOrder && <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />}
    </div>
  )
}
