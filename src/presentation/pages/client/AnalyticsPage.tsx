import { useState } from 'react'
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts'
import { format, subDays } from 'date-fns'
import {
  TrendingUp, ShoppingCart, Users, Users2, Kanban, CheckSquare, BarChart2,
} from 'lucide-react'
import {
  useCrmDashboard, useRevenueAnalytics, useLeadsAnalytics,
  useDealsAnalytics, useCustomersAnalytics,
} from '@/presentation/hooks/client/useAnalytics'
import { CardSkeleton, Skeleton } from '@/presentation/components/ui/Skeleton'
import { formatCurrency, formatNumber } from '@/shared/lib/utils'

// ─── Constants ────────────────────────────────────────────────────────────────

const today        = new Date()
const DEFAULT_FROM = format(subDays(today, 30), 'yyyy-MM-dd')
const DEFAULT_TO   = format(today, 'yyyy-MM-dd')

const PRESETS = [
  { label: '7d',  days: 7  },
  { label: '30d', days: 30 },
  { label: '90d', days: 90 },
]

const TABS = ['Dashboard', 'Revenue', 'Leads', 'Deals', 'Customers'] as const
type TabType = typeof TABS[number]

const DEAL_STAGE_COLORS: Record<string, string> = {
  NEW: '#94a3b8', CONTACTED: '#3b82f6', PROPOSAL: '#eab308',
  NEGOTIATION: '#f97316', WON: '#10b981', LOST: '#ef4444',
}

// ─── Shared UI ────────────────────────────────────────────────────────────────

function StatCard({ label, value, icon, color }: { label: string; value: string; icon: React.ReactNode; color: string }) {
  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${color}`}>{icon}</div>
      </div>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  )
}

function DateRangePicker({ from, to, onFromChange, onToChange, preset, onPresetChange }: {
  from: string; to: string
  onFromChange: (v: string) => void
  onToChange: (v: string) => void
  preset: string
  onPresetChange: (label: string, days: number) => void
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex rounded-xl border border-slate-200 overflow-hidden">
        {PRESETS.map(p => (
          <button key={p.label} onClick={() => onPresetChange(p.label, p.days)}
            className={`px-3 py-1.5 text-sm font-medium transition-colors ${preset === p.label ? 'bg-brand-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
            {p.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input type="date" value={from} max={to}
          onChange={e => { onFromChange(e.target.value); onPresetChange('', 0) }}
          className="h-9 rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        <span className="text-slate-400 text-sm">to</span>
        <input type="date" value={to} min={from}
          onChange={e => { onToChange(e.target.value); onPresetChange('', 0) }}
          className="h-9 rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
      </div>
    </div>
  )
}

function ChartCard({ title, icon, loading, empty, children }: {
  title: string; icon: React.ReactNode; loading: boolean; empty: boolean; children: React.ReactNode
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-5">
        {icon}
        <h2 className="font-semibold text-slate-900">{title}</h2>
      </div>
      {loading ? <Skeleton className="h-56 w-full" /> : empty ? (
        <div className="flex flex-col items-center justify-center h-56 text-slate-400">
          <BarChart2 className="h-10 w-10 mb-2" />
          <p className="text-sm">No data for selected range</p>
        </div>
      ) : children}
    </div>
  )
}

const CurrencyTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-sm font-bold text-brand-500">{formatCurrency(payload[0].value)}</p>
    </div>
  )
}

const CountTooltip = ({ active, payload, label, unit = '' }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-sm font-bold text-brand-500">{payload[0].value}{unit}</p>
    </div>
  )
}

// ─── Dashboard Tab ────────────────────────────────────────────────────────────

function DashboardTab() {
  const { data, isLoading } = useCrmDashboard()

  return (
    <div className="space-y-5">
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)}
        </div>
      ) : !data ? null : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard label="Today's Revenue" value={formatCurrency(data.orders.todayRevenue)}
              icon={<TrendingUp className="h-4 w-4 text-brand-500" />} color="bg-brand-50" />
            <StatCard label="Today's Orders" value={formatNumber(data.orders.today)}
              icon={<ShoppingCart className="h-4 w-4 text-brand-500" />} color="bg-brand-50" />
            <StatCard label="Pending Orders" value={formatNumber(data.orders.pending)}
              icon={<ShoppingCart className="h-4 w-4 text-yellow-500" />} color="bg-yellow-50" />
            <StatCard label="Avg Order Value" value={formatCurrency(data.orders.avgOrderValue)}
              icon={<TrendingUp className="h-4 w-4 text-emerald-600" />} color="bg-emerald-50" />
            <StatCard label="Total Customers" value={formatNumber(data.customers.total)}
              icon={<Users className="h-4 w-4 text-purple-600" />} color="bg-purple-50" />
            <StatCard label="Repeat Customers" value={formatNumber(data.customers.repeat)}
              icon={<Users className="h-4 w-4 text-purple-600" />} color="bg-purple-50" />
            <StatCard label="Total Leads" value={formatNumber(data.leads.total)}
              icon={<Users2 className="h-4 w-4 text-orange-500" />} color="bg-orange-50" />
            <StatCard label="Tasks Overdue" value={formatNumber(data.tasks.overdue)}
              icon={<CheckSquare className="h-4 w-4 text-red-500" />} color="bg-red-50" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {/* Orders by status mini bar */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingCart className="h-4 w-4 text-brand-500" />
                <h3 className="font-semibold text-slate-900">Orders by Status</h3>
              </div>
              <div className="space-y-2">
                {Object.entries(data.orders.byStatus).map(([status, count]) => {
                  const total = Object.values(data.orders.byStatus).reduce((a, b) => a + b, 0)
                  const pct = total ? Math.round((count / total) * 100) : 0
                  return (
                    <div key={status} className="flex items-center gap-3">
                      <span className="text-xs text-slate-500 w-24 shrink-0">{status}</span>
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-400 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-medium text-slate-700 w-6 text-right">{count}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Deal pipeline mini funnel */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center gap-2 mb-4">
                <Kanban className="h-4 w-4 text-brand-500" />
                <h3 className="font-semibold text-slate-900">Deal Pipeline</h3>
              </div>
              <div className="space-y-2">
                {Object.entries(data.deals.pipeline).map(([stage, { count, value }]) => (
                  <div key={stage} className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 w-28 shrink-0">{stage}</span>
                    <span className="text-xs font-medium text-slate-700">{count} deals</span>
                    <span className="text-xs text-brand-500 font-semibold">{formatCurrency(value)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ─── Revenue Tab ──────────────────────────────────────────────────────────────

function RevenueTab() {
  const [from, setFrom]         = useState(DEFAULT_FROM)
  const [to, setTo]             = useState(DEFAULT_TO)
  const [preset, setPreset]     = useState('30d')
  const [granularity, setGran]  = useState<'daily' | 'monthly'>('daily')

  const { data, isLoading } = useRevenueAnalytics(from, to, granularity)

  const chartData = data?.series?.map(d => ({
    date: format(new Date(d.date.endsWith('Z') ? d.date : d.date + 'Z'), granularity === 'monthly' ? 'MMM yy' : 'dd MMM'),
    revenue: d.revenue, orders: d.orderCount,
  })) ?? []

  const applyPreset = (label: string, days: number) => {
    if (!days) return
    setFrom(format(subDays(today, days), 'yyyy-MM-dd'))
    setTo(format(today, 'yyyy-MM-dd'))
    setPreset(label)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <DateRangePicker from={from} to={to} onFromChange={setFrom} onToChange={setTo}
          preset={preset} onPresetChange={applyPreset} />
        <div className="flex rounded-xl border border-slate-200 overflow-hidden">
          {(['daily', 'monthly'] as const).map(g => (
            <button key={g} onClick={() => setGran(g)}
              className={`px-3 py-1.5 text-sm font-medium transition-colors capitalize ${granularity === g ? 'bg-brand-500 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}>
              {g}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {isLoading ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />) : (
          <>
            <StatCard label="Total Revenue" value={formatCurrency(chartData.reduce((s, d) => s + d.revenue, 0))}
              icon={<TrendingUp className="h-4 w-4 text-brand-500" />} color="bg-brand-50" />
            <StatCard label="Total Orders" value={formatNumber(chartData.reduce((s, d) => s + d.orders, 0))}
              icon={<ShoppingCart className="h-4 w-4 text-brand-500" />} color="bg-brand-50" />
            <StatCard label="Avg Order Value"
              value={formatCurrency(chartData.length ? chartData.reduce((s, d) => s + d.revenue, 0) / Math.max(chartData.reduce((s, d) => s + d.orders, 0), 1) : 0)}
              icon={<TrendingUp className="h-4 w-4 text-emerald-600" />} color="bg-emerald-50" />
          </>
        )}
      </div>

      <ChartCard title="Revenue Over Time" icon={<TrendingUp className="h-4 w-4 text-brand-500" />}
        loading={isLoading} empty={!chartData.length}>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false}
              tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip content={<CurrencyTooltip />} />
            <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2.5}
              dot={false} activeDot={{ r: 5, fill: '#3b82f6' }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}

// ─── Leads Tab ────────────────────────────────────────────────────────────────

function LeadsTab() {
  const [from, setFrom] = useState(DEFAULT_FROM)
  const [to, setTo]     = useState(DEFAULT_TO)
  const [preset, setPreset] = useState('30d')
  const { data, isLoading, isError } = useLeadsAnalytics(from, to)

  const series = Array.isArray(data?.series) ? data.series : []

  const funnelData = [
    { stage: 'New',       value: series.length },
    { stage: 'Contacted', value: Math.round(series.length * 0.7) },
    { stage: 'Qualified', value: Math.round(series.length * 0.4) },
    { stage: 'Converted', value: Math.round(series.length * 0.2) },
  ]

  const chartData = series.map(d => ({
    date: format(new Date(d.date.endsWith('Z') ? d.date : d.date + 'Z'), 'dd MMM'),
    leads: d.orderCount,
  }))

  const applyPreset = (label: string, days: number) => {
    if (!days) return
    setFrom(format(subDays(today, days), 'yyyy-MM-dd'))
    setTo(format(today, 'yyyy-MM-dd'))
    setPreset(label)
  }

  if (isError) return (
    <div className="flex flex-col items-center justify-center py-16 text-slate-400 gap-2">
      <Users2 className="h-10 w-10" />
      <p className="text-sm">Lead analytics unavailable — the server returned an error.</p>
    </div>
  )

  return (
    <div className="space-y-5">
      <DateRangePicker from={from} to={to} onFromChange={setFrom} onToChange={setTo}
        preset={preset} onPresetChange={applyPreset} />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <ChartCard title="Lead Funnel" icon={<Users2 className="h-4 w-4 text-orange-500" />}
          loading={isLoading} empty={false}>
          <div className="space-y-3 py-4">
            {funnelData.map((f, i) => {
              const maxVal = funnelData[0].value || 1
              const width = Math.max((f.value / maxVal) * 100, 8)
              return (
                <div key={f.stage} className="flex items-center gap-3">
                  <span className="text-xs text-slate-500 w-20 shrink-0">{f.stage}</span>
                  <div className="flex-1 h-8 bg-slate-50 rounded-lg overflow-hidden">
                    <div className="h-full bg-orange-400 rounded-lg flex items-center px-3 transition-all"
                      style={{ width: `${width}%`, opacity: 1 - i * 0.15 }}>
                      <span className="text-xs font-semibold text-white">{f.value}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </ChartCard>

        <ChartCard title="New Leads Over Time" icon={<Users2 className="h-4 w-4 text-orange-500" />}
          loading={isLoading} empty={!chartData.length}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip content={<CountTooltip unit=" leads" />} />
              <Bar dataKey="leads" fill="#f97316" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}

// ─── Deals Tab ────────────────────────────────────────────────────────────────

function DealsTab() {
  const { data, isLoading } = useDealsAnalytics()

  const chartData = data?.stages
    ? Object.entries(data.stages).map(([stage, { count, value }]) => ({ stage, count, value }))
    : []

  const totalValue = chartData.reduce((s, d) => s + d.value, 0)

  return (
    <div className="space-y-5">
      <ChartCard title="Pipeline Value by Stage" icon={<Kanban className="h-4 w-4 text-brand-500" />}
        loading={isLoading} empty={!chartData.length}>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 8, left: 60, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false}
              tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <YAxis type="category" dataKey="stage" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
            <Tooltip content={<CurrencyTooltip />} />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={28}>
              {chartData.map(d => (
                <Cell key={d.stage} fill={DEAL_STAGE_COLORS[d.stage] ?? '#94a3b8'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {!isLoading && chartData.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b border-slate-100">
              <tr>
                {['Stage', 'Deals', 'Value', '% of Total'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {chartData.map(d => (
                <tr key={d.stage} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-medium text-slate-800">{d.stage}</td>
                  <td className="px-4 py-3 text-slate-600">{d.count}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{formatCurrency(d.value)}</td>
                  <td className="px-4 py-3 text-slate-500">{totalValue ? Math.round((d.value / totalValue) * 100) : 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ─── Customers Tab ────────────────────────────────────────────────────────────

function CustomersTab() {
  const [from, setFrom] = useState(DEFAULT_FROM)
  const [to, setTo]     = useState(DEFAULT_TO)
  const [preset, setPreset] = useState('30d')
  const { data, isLoading } = useCustomersAnalytics(from, to)

  const chartData = data?.series?.map(d => ({
    date: format(new Date(d.date.endsWith('Z') ? d.date : d.date + 'Z'), 'dd MMM'),
    customers: d.orderCount,
  })) ?? []

  const applyPreset = (label: string, days: number) => {
    if (!days) return
    setFrom(format(subDays(today, days), 'yyyy-MM-dd'))
    setTo(format(today, 'yyyy-MM-dd'))
    setPreset(label)
  }

  return (
    <div className="space-y-5">
      <DateRangePicker from={from} to={to} onFromChange={setFrom} onToChange={setTo}
        preset={preset} onPresetChange={applyPreset} />

      <div className="grid grid-cols-3 gap-4">
        {isLoading ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />) : (
          <>
            <StatCard label="New Customers" value={formatNumber(data?.newCustomers ?? 0)}
              icon={<Users className="h-4 w-4 text-purple-600" />} color="bg-purple-50" />
            <StatCard label="Total Customers" value="—"
              icon={<Users className="h-4 w-4 text-purple-600" />} color="bg-purple-50" />
            <StatCard label="Total Spent" value="—"
              icon={<TrendingUp className="h-4 w-4 text-brand-500" />} color="bg-brand-50" />
          </>
        )}
      </div>

      <ChartCard title="New Customers Over Time" icon={<Users className="h-4 w-4 text-purple-600" />}
        loading={isLoading} empty={!chartData.length}>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip content={<CountTooltip unit=" customers" />} />
            <Line type="monotone" dataKey="customers" stroke="#a855f7" strokeWidth={2.5}
              dot={false} activeDot={{ r: 5, fill: '#a855f7' }} />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}

// ─── Analytics Page ───────────────────────────────────────────────────────────

export function AnalyticsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('Dashboard')

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Analytics</h1>
        <p className="text-sm text-slate-400 mt-0.5">CRM insights and performance metrics</p>
      </div>

      <div className="flex border-b border-slate-100 bg-white rounded-t-2xl overflow-x-auto">
        {TABS.map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-5 py-3 text-sm font-medium transition-colors whitespace-nowrap ${
              activeTab === t
                ? 'text-brand-500 border-b-2 border-brand-500'
                : 'text-slate-500 hover:text-slate-700'
            }`}>
            {t}
          </button>
        ))}
      </div>

      <div>
        {activeTab === 'Dashboard'  && <DashboardTab />}
        {activeTab === 'Revenue'    && <RevenueTab />}
        {activeTab === 'Leads'      && <LeadsTab />}
        {activeTab === 'Deals'      && <DealsTab />}
        {activeTab === 'Customers'  && <CustomersTab />}
      </div>
    </div>
  )
}
