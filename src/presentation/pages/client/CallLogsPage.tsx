import { useState } from 'react'
import { Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed, PhoneOff, Voicemail, Plus, Trash2 } from 'lucide-react'
import { useCallLogs, useCreateCallLog, useDeleteCallLog } from '@/presentation/hooks/client/useCallLogs'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'
import { Modal } from '@/presentation/components/ui/Modal'
import { Pagination } from '@/presentation/components/ui/Pagination'
import { TableSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { SearchableSelect } from '@/presentation/components/ui/SearchableSelect'
import { useCustomerSearch, useLeadSearch, useDealSearch } from '@/presentation/hooks/client/useSearch'
import { formatDate, formatDateShort } from '@/shared/lib/utils'
import type { CallLogResponse, CallLogRequest, CallDirection, CallStatus } from '@/shared/types'

const DIRECTION_OPTIONS = [
  { value: 'INBOUND',  label: 'Inbound'  },
  { value: 'OUTBOUND', label: 'Outbound' },
]

const STATUS_OPTIONS = [
  { value: 'ANSWERED',  label: 'Answered'  },
  { value: 'NO_ANSWER', label: 'No Answer' },
  { value: 'BUSY',      label: 'Busy'      },
  { value: 'VOICEMAIL', label: 'Voicemail' },
]

const directionVariant = (d: CallDirection): 'blue' | 'orange' =>
  d === 'INBOUND' ? 'blue' : 'orange'

const statusVariant = (s: CallStatus): 'green' | 'grey' | 'red' | 'yellow' =>
  ({ ANSWERED: 'green', NO_ANSWER: 'grey', BUSY: 'red', VOICEMAIL: 'yellow' } as Record<CallStatus, 'green' | 'grey' | 'red' | 'yellow'>)[s] ?? 'grey'

function directionIcon(direction: CallDirection, status: CallStatus) {
  const cls = 'h-4 w-4'
  if (status === 'VOICEMAIL') return <Voicemail className={`${cls} text-amber-500`} />
  if (status === 'NO_ANSWER' || status === 'BUSY') return <PhoneMissed className={`${cls} text-red-400`} />
  if (direction === 'INBOUND') return <PhoneIncoming className={`${cls} text-blue-500`} />
  if (direction === 'OUTBOUND') return <PhoneOutgoing className={`${cls} text-green-500`} />
  return <Phone className={cls} />
}

const EMPTY_FORM: CallLogRequest = {
  direction: 'OUTBOUND', status: 'ANSWERED', customerId: '', leadId: '', dealId: '',
  durationMinutes: undefined, notes: '', nextAction: '', calledAt: '',
}

function LogCallModal({ onClose }: { onClose: () => void }) {
  const { mutate: create, isPending } = useCreateCallLog()
  const [form, setForm] = useState<CallLogRequest>(EMPTY_FORM)
  const [customerName, setCustomerName] = useState('')
  const [leadName, setLeadName]         = useState('')
  const [dealName, setDealName]         = useState('')
  const [customerQuery, setCustomerQuery] = useState('')
  const [leadQuery, setLeadQuery]         = useState('')
  const [dealQuery, setDealQuery]         = useState('')

  const { data: customerResults, isLoading: customerLoading } = useCustomerSearch(customerQuery)
  const { data: leadResults,     isLoading: leadLoading }     = useLeadSearch(leadQuery)
  const { data: dealResults,     isLoading: dealLoading }     = useDealSearch(dealQuery)

  const set = (key: keyof CallLogRequest) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [key]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const payload: CallLogRequest = {
      ...form,
      customerId: form.customerId || undefined,
      leadId: form.leadId || undefined,
      dealId: form.dealId || undefined,
      notes: form.notes || undefined,
      nextAction: form.nextAction || undefined,
      calledAt: form.calledAt || undefined,
    }
    create(payload, { onSuccess: onClose })
  }

  return (
    <Modal open onClose={onClose} title="Log Call" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Select label="Direction" value={form.direction}
            onChange={v => setForm(p => ({ ...p, direction: v as CallDirection }))} options={DIRECTION_OPTIONS} />
          <Select label="Status" value={form.status}
            onChange={v => setForm(p => ({ ...p, status: v as CallStatus }))} options={STATUS_OPTIONS} />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <SearchableSelect
            label="Customer ID"
            placeholder="Search customers…"
            value={form.customerId ?? ''}
            displayValue={customerName}
            onSelect={(id, item) => { setForm(p => ({ ...p, customerId: id })); setCustomerName(item.name || item.waId) }}
            onClear={() => { setForm(p => ({ ...p, customerId: '' })); setCustomerName('') }}
            onQueryChange={setCustomerQuery}
            items={customerResults}
            isLoading={customerLoading}
            renderItem={item => ({ primary: item.name || item.waId, secondary: item.phone })}
          />
          <SearchableSelect
            label="Lead ID"
            placeholder="Search leads…"
            value={form.leadId ?? ''}
            displayValue={leadName}
            onSelect={(id, item) => { setForm(p => ({ ...p, leadId: id })); setLeadName(item.name) }}
            onClear={() => { setForm(p => ({ ...p, leadId: '' })); setLeadName('') }}
            onQueryChange={setLeadQuery}
            items={leadResults}
            isLoading={leadLoading}
            renderItem={item => ({ primary: item.name, secondary: item.phone ?? item.email })}
          />
          <SearchableSelect
            label="Deal ID"
            placeholder="Search deals…"
            value={form.dealId ?? ''}
            displayValue={dealName}
            onSelect={(id, item) => { setForm(p => ({ ...p, dealId: id })); setDealName(item.title) }}
            onClear={() => { setForm(p => ({ ...p, dealId: '' })); setDealName('') }}
            onQueryChange={setDealQuery}
            items={dealResults}
            isLoading={dealLoading}
            renderItem={item => ({ primary: item.title, secondary: item.stage })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input label="Duration (minutes)" type="number" min={0}
            value={form.durationMinutes ?? ''} placeholder="Optional"
            onChange={e => setForm(p => ({ ...p, durationMinutes: e.target.value ? Number(e.target.value) : undefined }))} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Called At</label>
            <input type="datetime-local" value={form.calledAt ?? ''}
              onChange={e => setForm(p => ({ ...p, calledAt: e.target.value }))}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
          <textarea value={form.notes ?? ''} onChange={set('notes')} rows={2}
            placeholder="Optional notes"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
        </div>

        <Input label="Next Action" value={form.nextAction ?? ''} onChange={set('nextAction')}
          placeholder="Follow-up action" hint="If filled, a follow-up task is auto-created" />

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isPending}>Log Call</Button>
        </div>
      </form>
    </Modal>
  )
}

function DeleteCallLogModal({ log, onClose }: { log: CallLogResponse; onClose: () => void }) {
  const { mutate, isPending } = useDeleteCallLog()
  return (
    <Modal open onClose={onClose} title="Delete Call Log" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">Delete this call log from <strong>{formatDateShort(log.calledAt)}</strong>? This cannot be undone.</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={isPending}
            onClick={() => mutate(log.id, { onSuccess: onClose })}>Delete</Button>
        </div>
      </div>
    </Modal>
  )
}

export function CallLogsPage() {
  const [page, setPage] = useState(0)
  const [showCreate, setShowCreate] = useState(false)
  const [deleteLog, setDeleteLog] = useState<CallLogResponse | null>(null)

  const { data, isLoading } = useCallLogs({ page, size: 20 })

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Call Logs</h1>
          <p className="text-sm text-slate-400 mt-0.5">Track all inbound and outbound calls</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" />Log Call
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? <TableSkeleton rows={8} cols={8} /> : !data?.content?.length ? (
          <EmptyState icon={<Phone className="h-10 w-10" />} title="No call logs found"
            message="Log your first call to start tracking inbound and outbound activity"
            action={{ label: 'Log Call', onClick: () => setShowCreate(true) }} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100">
                  <tr>
                    {['Direction', 'Status', 'Duration', 'Customer / Lead / Deal', 'Notes', 'Called By', 'Called At', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.content.map(log => (
                    <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100">
                            {directionIcon(log.direction, log.status)}
                          </div>
                          <Badge variant={directionVariant(log.direction)}>{log.direction}</Badge>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={statusVariant(log.status)}>{log.status.replace('_', ' ')}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {log.durationMinutes != null ? `${log.durationMinutes} min` : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-0.5">
                          {log.customerId && (
                            <span className="text-xs font-mono text-slate-400 truncate max-w-[120px]" title={log.customerId}>{log.customerId.slice(0, 8)}…</span>
                          )}
                          {log.leadId && (
                            <span className="text-xs font-mono text-slate-400 truncate max-w-[120px]" title={log.leadId}>{log.leadId.slice(0, 8)}…</span>
                          )}
                          {log.dealId && (
                            <span className="text-xs font-mono text-slate-400 truncate max-w-[120px]" title={log.dealId}>{log.dealId.slice(0, 8)}…</span>
                          )}
                          {!log.customerId && !log.leadId && !log.dealId && (
                            <span className="text-slate-300">—</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {log.notes ? (
                          <span className="text-xs text-slate-500 truncate max-w-[160px] block" title={log.notes}>{log.notes}</span>
                        ) : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{log.calledBy || '—'}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">{formatDate(log.calledAt)}</td>
                      <td className="px-4 py-3.5">
                        <button onClick={() => setDeleteLog(log)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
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

      {showCreate && <LogCallModal onClose={() => setShowCreate(false)} />}
      {deleteLog  && <DeleteCallLogModal log={deleteLog} onClose={() => setDeleteLog(null)} />}
    </div>
  )
}
