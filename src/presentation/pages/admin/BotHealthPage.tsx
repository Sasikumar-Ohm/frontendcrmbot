import { Activity, RefreshCw } from 'lucide-react'
import { useBotHealth } from '@/presentation/hooks/admin/useBotHealth'
import { Badge } from '@/presentation/components/ui/Badge'
import { TableSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import type { PlanStatus } from '@/shared/types'

const planStatusBadge = (status: PlanStatus) => {
  const m: Record<PlanStatus, 'green' | 'yellow' | 'red'> = { ACTIVE: 'green', TRIAL: 'yellow', SUSPENDED: 'red' }
  return <Badge variant={m[status]} dot>{status}</Badge>
}

export function BotHealthPage() {
  const { data, isLoading, dataUpdatedAt, refetch, isFetching } = useBotHealth()

  const lastUpdated = dataUpdatedAt
    ? new Date(dataUpdatedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    : '—'

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Bot Health</h1>
          <p className="text-sm text-slate-400 mt-0.5">Live status of all tenant WhatsApp bots</p>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-xs text-slate-400">
            Last updated: <span className="font-medium text-slate-600">{lastUpdated}</span>
          </p>
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <div className="flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />
            <span className="text-xs font-medium text-brand-700">Auto-refresh 30s</span>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      {!isLoading && data && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Total Bots', value: data.length, color: 'bg-slate-50 text-slate-700' },
            { label: 'Running', value: data.filter(b => b.isActive).length, color: 'bg-brand-50 text-brand-700' },
            { label: 'Suspended', value: data.filter(b => !b.isActive).length, color: 'bg-red-50 text-red-700' },
            { label: 'Active Sessions', value: data.reduce((s, b) => s + b.activeSessions, 0), color: 'bg-brand-50 text-brand-700' },
          ].map(card => (
            <div key={card.label} className={`rounded-xl p-4 ${card.color.split(' ')[0]}`}>
              <p className={`text-2xl font-bold ${card.color.split(' ')[1]}`}>{card.value}</p>
              <p className="text-xs text-slate-500 mt-1">{card.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={6} cols={5} />
        ) : !data?.length ? (
          <EmptyState
            icon={<Activity className="h-10 w-10" />}
            title="No bots to monitor"
            message="Bot health data will appear here once clients are onboarded"
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100">
                <tr>
                  {['Business', 'Plan Status', 'Active Sessions', 'Bot Status', 'Health'].map(h => (
                    <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {data.map(bot => (
                  <tr key={bot.tenantId} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${bot.isActive ? 'bg-brand-100 text-brand-700' : 'bg-red-100 text-red-600'}`}>
                          {bot.businessName.charAt(0)}
                        </div>
                        <p className="font-semibold text-slate-900">{bot.businessName}</p>
                      </div>
                    </td>
                    <td className="px-4 py-4">{planStatusBadge(bot.planStatus)}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${bot.activeSessions > 0 ? 'bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-500'}`}>
                        {bot.activeSessions > 0 && <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse" />}
                        {bot.activeSessions} session{bot.activeSessions !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <Badge variant={bot.isActive ? 'green' : 'red'} dot>
                        {bot.isActive ? 'Running' : 'Suspended'}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 max-w-24 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${bot.isActive ? 'bg-brand-500' : 'bg-red-400'}`}
                            style={{ width: bot.isActive ? `${Math.min(100, (bot.activeSessions / 10) * 100)}%` : '0%' }}
                          />
                        </div>
                        <span className="text-xs text-slate-400">
                          {bot.isActive ? 'Healthy' : 'Offline'}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
