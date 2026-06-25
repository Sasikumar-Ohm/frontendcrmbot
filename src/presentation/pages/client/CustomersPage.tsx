import { useState } from 'react'
import { Download, Users, Pencil, Check, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import {
  useCustomers, useCustomerPagination,
  useExportCustomers, useUpdateCustomerName,
} from '@/presentation/hooks/client/useCustomers'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { TableSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { Pagination } from '@/presentation/components/ui/Pagination'
import { formatCurrency, formatDateShort } from '@/shared/lib/utils'
import type { CustomerResponse } from '@/shared/types'

// ─── Inline Name Edit ─────────────────────────────────────────────────────────

function InlineNameEdit({ customer }: { customer: CustomerResponse }) {
  const [editing, setEditing] = useState(false)
  const [value, setValue]     = useState(customer.name || '')
  const { mutate, isPending } = useUpdateCustomerName()

  const save = () => {
    if (!value.trim() || value.trim() === customer.name) { setEditing(false); return }
    mutate({ id: customer.id, name: value.trim() }, { onSuccess: () => setEditing(false) })
  }

  const cancel = () => { setValue(customer.name || ''); setEditing(false) }

  if (editing) {
    return (
      <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
        <input
          autoFocus
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') cancel() }}
          className="h-7 w-32 rounded-lg border border-brand-300 px-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button onClick={save} disabled={isPending}
          className="flex h-6 w-6 items-center justify-center rounded-md text-emerald-600 hover:bg-emerald-50 disabled:opacity-40 transition-colors">
          <Check className="h-3.5 w-3.5" />
        </button>
        <button onClick={cancel}
          className="flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 transition-colors">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5 group/name">
      <p className="font-medium text-slate-800">{customer.name || '—'}</p>
      <button
        onClick={e => { e.stopPropagation(); setEditing(true) }}
        className="opacity-0 group-hover/name:opacity-100 flex h-5 w-5 items-center justify-center rounded text-slate-400 hover:text-brand-500 transition-all">
        <Pencil className="h-3 w-3" />
      </button>
    </div>
  )
}

// ─── Customers Page ───────────────────────────────────────────────────────────

export function CustomersPage() {
  const navigate = useNavigate()
  const { page, setPage }                           = useCustomerPagination()
  const { data, isLoading }                         = useCustomers()
  const { mutate: exportCsv, isPending: exporting } = useExportCustomers()

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Customers</h1>
          <p className="text-sm text-slate-400 mt-0.5">All WhatsApp customers in one place</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => exportCsv()} loading={exporting}>
          <Download className="h-4 w-4" />Export CSV
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? <TableSkeleton rows={8} cols={6} /> : !data?.content?.length ? (
          <EmptyState icon={<Users className="h-10 w-10" />} title="No customers yet"
            message="Customers who interact with your WhatsApp bot will appear here" />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100">
                  <tr>
                    {['Customer', 'WA ID', 'Orders', 'Total Spent', 'Last Order', 'Status'].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.content.map(customer => (
                    <tr key={customer.id} onClick={() => navigate(`/dashboard/customers/${customer.id}`)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">
                            {(customer.name || customer.waId).charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <InlineNameEdit customer={customer} />
                            <p className="text-xs text-slate-400">{customer.phone}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500">{customer.waId}</td>
                      <td className="px-4 py-3.5 font-semibold text-slate-800">{customer.totalOrders}</td>
                      <td className="px-4 py-3.5 font-semibold text-slate-800">{formatCurrency(customer.totalSpent)}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {customer.lastOrderAt ? formatDateShort(customer.lastOrderAt) : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={customer.optedOut ? 'red' : 'green'} dot>
                          {customer.optedOut ? 'Opted Out' : 'Active'}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 px-2">
              <Pagination page={data.number} totalPages={data.totalPages}
                totalElements={data.totalElements} size={data.size} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>
    </div>
  )
}
