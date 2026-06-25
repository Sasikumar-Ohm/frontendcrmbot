import { useState } from 'react'
import { Plus, Mail, Send, X, Trash2 } from 'lucide-react'
import {
  useEmailCampaigns, useCreateEmailCampaign, useSendEmailCampaign,
  useCancelEmailCampaign, useDeleteEmailCampaign,
} from '@/presentation/hooks/client/useEmailCampaigns'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'
import { Modal } from '@/presentation/components/ui/Modal'
import { Pagination } from '@/presentation/components/ui/Pagination'
import { TableSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { formatDate, formatDateShort } from '@/shared/lib/utils'
import type { EmailCampaignResponse, EmailCampaignRequest } from '@/shared/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const statusVariant = (s: string): 'grey' | 'blue' | 'yellow' | 'green' | 'red' | 'orange' => {
  const m: Record<string, any> = {
    DRAFT: 'grey', SCHEDULED: 'blue', SENDING: 'yellow', SENT: 'green', FAILED: 'red', CANCELLED: 'grey',
  }
  return m[s] ?? 'grey'
}

const audienceVariant = (a: string): 'blue' | 'purple' | 'orange' | 'grey' => {
  const m: Record<string, any> = {
    ALL_CUSTOMERS: 'blue', REPEAT_CUSTOMERS: 'purple', LEADS: 'orange', CUSTOM: 'grey',
  }
  return m[a] ?? 'grey'
}

const AUDIENCE_OPTIONS = [
  { value: 'ALL_CUSTOMERS',    label: 'All Customers'    },
  { value: 'REPEAT_CUSTOMERS', label: 'Repeat Customers' },
  { value: 'LEADS',            label: 'Leads'            },
  { value: 'CUSTOM',           label: 'Custom'           },
]

// ─── New Campaign Modal (multi-step) ─────────────────────────────────────────

function NewCampaignModal({ onClose }: { onClose: () => void }) {
  const { mutate: create, isPending } = useCreateEmailCampaign()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<EmailCampaignRequest>({
    name: '', subject: '', body: '', audience: 'ALL_CUSTOMERS',
    scheduledAt: '', customEmails: [],
  })
  const [scheduleMode, setScheduleMode] = useState<'now' | 'later'>('now')
  const [customEmailsText, setCustomEmailsText] = useState('')

  const set = (key: keyof EmailCampaignRequest) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [key]: e.target.value }))

  const canNext = () => {
    if (step === 1) return !!form.name.trim() && !!form.subject.trim() && !!form.audience
    if (step === 2) return !!form.body.trim()
    return true
  }

  const handleSubmit = () => {
    const payload: EmailCampaignRequest = {
      ...form,
      scheduledAt: scheduleMode === 'later' && form.scheduledAt ? form.scheduledAt : undefined,
      customEmails: form.audience === 'CUSTOM'
        ? customEmailsText.split(',').map(e => e.trim()).filter(Boolean)
        : undefined,
    }
    create(payload, { onSuccess: onClose })
  }

  return (
    <Modal open onClose={onClose} title="New Email Campaign" size="lg">
      <div className="space-y-5">
        {/* Step indicator */}
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                step >= s ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-400'
              }`}>{s}</div>
              <span className={`text-xs font-medium ${step >= s ? 'text-brand-500' : 'text-slate-400'}`}>
                {['Basics', 'Content', 'Schedule'][s - 1]}
              </span>
              {s < 3 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-brand-400' : 'bg-slate-100'}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Name, Subject, Audience */}
        {step === 1 && (
          <div className="space-y-4">
            <Input label="Campaign Name *" value={form.name} onChange={set('name')} placeholder="e.g. Summer Sale Announcement" />
            <Input label="Subject Line *" value={form.subject} onChange={set('subject')} placeholder="Email subject" />
            <Select label="Audience *" value={form.audience}
              onChange={v => setForm(p => ({ ...p, audience: v }))} options={AUDIENCE_OPTIONS} />
            {form.audience === 'CUSTOM' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Custom Emails</label>
                <textarea value={customEmailsText}
                  onChange={e => setCustomEmailsText(e.target.value)}
                  rows={3} placeholder="email1@example.com, email2@example.com"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
                <p className="text-xs text-slate-400 mt-1">Comma-separated email addresses</p>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Body */}
        {step === 2 && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Body *</label>
              <textarea value={form.body} onChange={set('body')} rows={8}
                placeholder="Write your email content here..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
            </div>
            <p className="text-xs text-slate-400 bg-slate-50 rounded-lg px-3 py-2">
              Tip: Use <code className="font-mono bg-slate-100 px-1 rounded">{'{{name}}'}</code> as a placeholder for the recipient's name.
            </p>
          </div>
        )}

        {/* Step 3: Schedule */}
        {step === 3 && (
          <div className="space-y-4">
            <div className="flex gap-3">
              {(['now', 'later'] as const).map(m => (
                <button key={m} onClick={() => setScheduleMode(m)}
                  className={`flex-1 rounded-xl border-2 px-4 py-3 text-sm font-medium transition-colors capitalize ${
                    scheduleMode === m ? 'border-brand-500 bg-brand-50 text-brand-600' : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}>
                  {m === 'now' ? 'Send Now' : 'Schedule Later'}
                </button>
              ))}
            </div>
            {scheduleMode === 'later' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Send At</label>
                <input type="datetime-local" value={form.scheduledAt ?? ''}
                  onChange={e => setForm(p => ({ ...p, scheduledAt: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
              </div>
            )}
          </div>
        )}

        <div className="flex justify-between pt-2 border-t border-slate-100">
          <Button variant="secondary" onClick={step === 1 ? onClose : () => setStep(s => s - 1)}>
            {step === 1 ? 'Cancel' : 'Back'}
          </Button>
          {step < 3 ? (
            <Button disabled={!canNext()} onClick={() => setStep(s => s + 1)}>Next</Button>
          ) : (
            <Button loading={isPending} onClick={handleSubmit}>
              {scheduleMode === 'now' ? 'Send Campaign' : 'Schedule Campaign'}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  )
}

// ─── Email Campaigns Page ─────────────────────────────────────────────────────

export function EmailCampaignsPage() {
  const [page, setPage]           = useState(0)
  const [showCreate, setShowCreate] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<EmailCampaignResponse | null>(null)

  const { data, isLoading } = useEmailCampaigns(page)
  const { mutate: send, isPending: sending, variables: sendingId }     = useSendEmailCampaign()
  const { mutate: cancel, isPending: cancelling, variables: cancelId } = useCancelEmailCampaign()
  const { mutate: del, isPending: deleting }                           = useDeleteEmailCampaign()

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Email Campaigns</h1>
          <p className="text-sm text-slate-400 mt-0.5">Create and manage email campaigns</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" />New Campaign
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? <TableSkeleton rows={8} cols={7} /> : !data?.content?.length ? (
          <EmptyState icon={<Mail className="h-10 w-10" />} title="No campaigns yet"
            message="Create your first email campaign to reach your customers"
            action={{ label: 'New Campaign', onClick: () => setShowCreate(true) }} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100">
                  <tr>
                    {['Name', 'Audience', 'Status', 'Recipients', 'Sent / Failed', 'Date', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.content.map(c => (
                    <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">{c.name}</p>
                        <p className="text-xs text-slate-400 truncate max-w-[160px]">{c.subject}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={audienceVariant(c.audience)}>
                          {c.audience.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="space-y-1">
                          <Badge variant={statusVariant(c.status)}>{c.status}</Badge>
                          {c.status === 'SENDING' && c.totalRecipients > 0 && (
                            <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div className="h-full bg-yellow-400 rounded-full transition-all"
                                style={{ width: `${Math.round((c.sentCount / c.totalRecipients) * 100)}%` }} />
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-600">{c.totalRecipients}</td>
                      <td className="px-4 py-3.5">
                        <span className="text-emerald-600 font-medium">{c.sentCount}</span>
                        {c.failedCount > 0 && (
                          <span className="text-red-500 ml-1">/ {c.failedCount}</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {c.sentAt ? formatDateShort(c.sentAt) : c.scheduledAt ? `Scheduled: ${formatDateShort(c.scheduledAt)}` : formatDate(c.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          {(c.status === 'DRAFT' || c.status === 'SCHEDULED') && (
                            <button
                              onClick={() => send({ id: c.id })}
                              disabled={sending && sendingId?.id === c.id}
                              title="Send Now"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-brand-50 hover:text-brand-500 transition-colors disabled:opacity-40">
                              <Send className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {(c.status === 'SCHEDULED' || c.status === 'SENDING') && (
                            <button
                              onClick={() => cancel(c.id)}
                              disabled={cancelling && cancelId === c.id}
                              title="Cancel"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-yellow-50 hover:text-yellow-600 transition-colors disabled:opacity-40">
                              <X className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {(c.status === 'DRAFT' || c.status === 'CANCELLED' || c.status === 'FAILED') && (
                            <button
                              onClick={() => setDeleteTarget(c)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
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

      {showCreate && <NewCampaignModal onClose={() => setShowCreate(false)} />}

      {deleteTarget && (
        <Modal open onClose={() => setDeleteTarget(null)} title="Delete Campaign" size="sm">
          <div className="space-y-4">
            <p className="text-sm text-slate-600">Delete <strong>{deleteTarget.name}</strong>? This cannot be undone.</p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
              <Button variant="danger" loading={deleting}
                onClick={() => del(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) })}>Delete</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
