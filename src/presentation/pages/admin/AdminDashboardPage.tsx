import { useAdminDashboard } from '@/presentation/hooks/admin/useAdminDashboard'
import { Building2, CheckCircle2, ShoppingCart, Users, UserCheck } from 'lucide-react'
import { CardSkeleton } from '@/presentation/components/ui/Skeleton'
import { formatNumber } from '@/shared/lib/utils'

const STAT_CARDS = [
  { key: 'totalTenants',   label: 'Total Clients',   icon: Building2,    bg: 'bg-brand-50',   color: 'text-brand-500'   },
  { key: 'activeTenants',  label: 'Active Clients',  icon: CheckCircle2, bg: 'bg-brand-50',  color: 'text-brand-500'  },
  { key: 'totalOrders',    label: 'Total Orders',    icon: ShoppingCart, bg: 'bg-purple-50', color: 'text-purple-600' },
  { key: 'totalCustomers', label: 'Total Customers', icon: Users,        bg: 'bg-yellow-50', color: 'text-yellow-600' },
  { key: 'totalUsers',     label: 'Total Users',     icon: UserCheck,    bg: 'bg-orange-50', color: 'text-orange-600' },
]

export function AdminDashboardPage() {
  const { data, isLoading } = useAdminDashboard()

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Platform Overview</h1>
        <p className="text-sm text-slate-400 mt-0.5">Real-time metrics across all tenants</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {isLoading ? Array.from({ length: 5 }).map((_, i) => <CardSkeleton key={i} />) :
          STAT_CARDS.map(card => {
            const Icon  = card.icon
            const value = data?.[card.key as keyof typeof data] ?? 0
            return (
              <div key={card.key} className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.bg}`}>
                    <Icon className={`h-5 w-5 ${card.color}`} />
                  </div>
                </div>
                <p className="text-3xl font-bold text-slate-900">{formatNumber(value as number)}</p>
                <div className={`mt-3 h-1 rounded-full ${card.bg}`} />
              </div>
            )
          })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Platform Health</h2>
          <div className="space-y-3">
            {['API Status', 'WhatsApp Gateway', 'Database'].map(label => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-sm text-slate-600">{label}</span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-brand-50 text-brand-500">Operational</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Quick Stats</h2>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex justify-between">
                  <div className="h-4 w-32 skeleton rounded" /><div className="h-4 w-16 skeleton rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {[
                { label: 'Active Rate',             value: data && data.totalTenants > 0 ? `${((data.activeTenants / data.totalTenants) * 100).toFixed(1)}%` : '0%' },
                { label: 'Avg Orders / Client',     value: data && data.activeTenants > 0 ? String(Math.round(data.totalOrders    / data.activeTenants)) : '0' },
                { label: 'Avg Customers / Client',  value: data && data.activeTenants > 0 ? String(Math.round(data.totalCustomers / data.activeTenants)) : '0' },
              ].map(row => (
                <div key={row.label} className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">{row.label}</span>
                  <span className="text-sm font-bold text-slate-900">{row.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
