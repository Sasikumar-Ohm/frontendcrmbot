import { useState, useEffect } from 'react'
import { Plus, Megaphone, Send, Loader2 } from 'lucide-react'
import { useBroadcasts, useCreateBroadcast, useSendBroadcast } from '@/presentation/hooks/client/useBroadcasts'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'
import { Modal } from '@/presentation/components/ui/Modal'
import { TableSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { useQueryClient } from '@tanstack/react-query'
import { formatDate } from '@/shared/lib/utils'
import type { BroadcastFormData, TargetSegment } from '@/shared/types'

const SEGMENT_LABELS: Record<TargetSegment, string> = {
  ALL:          'All Customers',
  REPEAT:       'Repeat Buyers (2+ orders)',
  INACTIVE_30D: 'Inactive 30+ days',
}

const SEGMENT_OPTIONS = Object.entries(SEGMENT_LABELS).map(([v, l]) => ({ value: v, label: l }))

function statusBadge(status: string) {
  if (status === 'DRAFT')     return <Badge variant="grey">Draft</Badge>
  if (status === 'COMPLETED') return <Badge variant="green" dot>Completed</Badge>
  if (status === 'FAILED')    return <Badge variant="red" dot>Failed</Badge>
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700 ring-1 ring-brand-200">
      <Loader2 className="h-3 w-3 animate-spin" />Sending
    </span>
  )
}

function CreateBroadcastModal({ onClose }: { onClose: () => void }) {
  const { mutate, isPending } = useCreateBroadcast()
  const [form, setForm]       = useState<BroadcastFormData>({ title: '', message: '', targetSegment: 'ALL' })
  const [errors, setErrors]   = useState<{ title?: string; message?: string }>({})

  const validate = () => {
    const e: typeof errors = {}
    if (!form.title.trim())   e.title   = 'Title is required'
    if (!form.message.trim()) e.message = 'Message is required'
    setErrors(e)
    return !e.title && !e.message
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) mutate(form, { onSuccess: onClose })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input label="Broadcast Title" required value={form.title} error={errors.title}
        onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
        placeholder="e.g. Weekend Sale Announcement" />
      <Select label="Target Audience" required value={form.targetSegment}
        onChange={v => setForm(p => ({ ...p, targetSegment: v as TargetSegment }))}
        options={SEGMENT_OPTIONS} />
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          Message <span className="text-red-500">*</span>
        </label>
        <textarea value={form.message} rows={5}
          onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
          placeholder="Write your broadcast message here…"
          className={`w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none ${errors.message ? 'border-red-400' : 'border-slate-200'}`} />
        {errors.message && <p className="mt-1 text-xs text-red-500">{errors.message}</p>}
        <p className="mt-1 text-xs text-slate-400">{form.message.length} characters</p>
      </div>
      <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs text-amber-700">
        Will be sent to <strong>{SEGMENT_LABELS[form.targetSegment]}</strong> via WhatsApp.
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isPending}>Create Broadcast</Button>
      </div>
    </form>
  )
}

export function BroadcastsPage() {
  const queryClient = useQueryClient()
  const { data: broadcasts, isLoading } = useBroadcasts()
  const { mutate: doSend, isPending: sending, variables: sendingId } = useSendBroadcast()
  const [showCreate, setShowCreate] = useState(false)

  const hasSending = broadcasts?.some(b => b.status === 'SENDING')
  useEffect(() => {
    if (!hasSending) return
    const interval = setInterval(() => queryClient.invalidateQueries({ queryKey: ['broadcasts'] }), 3000)
    return () => clearInterval(interval)
  }, [hasSending, queryClient])

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Broadcasts</h1>
          <p className="text-sm text-slate-400 mt-0.5">Send bulk WhatsApp messages to customer segments</p>
        </div>
        <Button onClick={() => setShowCreate(true)}><Plus className="h-4 w-4" />Create Broadcast</Button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? <TableSkeleton rows={5} cols={5} /> : !broadcasts?.length ? (
          <EmptyState icon={<Megaphone className="h-10 w-10" />} title="No broadcasts yet"
            message="Create a broadcast to send promotions or announcements to your customers"
            action={{ label: 'Create Broadcast', onClick: () => setShowCreate(true) }} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-slate-100">
                <tr>
                  {['Title', 'Segment', 'Status', 'Sent To', 'Created', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {broadcasts.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-4 py-4">
                      <p className="font-semibold text-slate-900">{b.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5 max-w-xs truncate">{b.message}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600">{SEGMENT_LABELS[b.targetSegment]}</td>
                    <td className="px-4 py-4">{statusBadge(b.status)}</td>
                    <td className="px-4 py-4">
                      <span className="font-semibold text-slate-700">{b.sentCount}</span>
                      <span className="text-slate-400 text-xs ml-1">recipients</span>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-400 whitespace-nowrap">{formatDate(b.createdAt)}</td>
                    <td className="px-4 py-4">
                      {b.status === 'DRAFT' && (
                        <Button size="sm" loading={sending && sendingId === b.id} onClick={() => doSend(b.id)}>
                          <Send className="h-3.5 w-3.5" />Send
                        </Button>
                      )}
                      {b.status === 'SENDING' && (
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />Sending…
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)}
        title="Create Broadcast" description="Compose a message to send to a customer segment" size="md">
        <CreateBroadcastModal onClose={() => setShowCreate(false)} />
      </Modal>
    </div>
  )
}
