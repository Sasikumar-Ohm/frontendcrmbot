import { useState } from 'react'
import {
  Ticket, Plus, Pencil, Trash2, MessageSquare, ChevronDown,
  AlertTriangle, Clock, CheckCircle2, XCircle, Lock,
} from 'lucide-react'
import { DocumentsPanel } from '@/presentation/components/client/DocumentsPanel'
import {
  useTickets, useTicketSummary, useCreateTicket, useUpdateTicket,
  useUpdateTicketStatus, useAddTicketComment, useTicketComments, useDeleteTicket,
} from '@/presentation/hooks/client/useTickets'
import { useCustomerSearch, useLeadSearch, useTeamSearch } from '@/presentation/hooks/client/useSearch'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'
import { Modal } from '@/presentation/components/ui/Modal'
import { Pagination } from '@/presentation/components/ui/Pagination'
import { TableSkeleton, CardSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { SearchableSelect } from '@/presentation/components/ui/SearchableSelect'
import { formatDate, formatDateShort } from '@/shared/lib/utils'
import type { TicketResponse, TicketRequest, TicketStatus, TicketPriority, TicketComment } from '@/shared/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_TABS = ['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const
type TabValue = typeof STATUS_TABS[number]

const PRIORITY_OPTIONS = [
  { value: 'LOW',    label: 'Low'    },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH',   label: 'High'   },
  { value: 'URGENT', label: 'Urgent' },
]

const STATUS_OPTIONS = [
  { value: 'OPEN',        label: 'Open'        },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'RESOLVED',    label: 'Resolved'    },
  { value: 'CLOSED',      label: 'Closed'      },
]

const priorityVariant = (p: string): 'red' | 'yellow' | 'blue' | 'grey' =>
  ({ URGENT: 'red', HIGH: 'yellow', MEDIUM: 'blue', LOW: 'grey' } as Record<string, 'red' | 'yellow' | 'blue' | 'grey'>)[p] ?? 'grey'

const statusVariant = (s: string): 'red' | 'blue' | 'green' | 'grey' =>
  ({ OPEN: 'red', IN_PROGRESS: 'blue', RESOLVED: 'green', CLOSED: 'grey' } as Record<string, 'red' | 'blue' | 'green' | 'grey'>)[s] ?? 'grey'

const EMPTY_FORM: TicketRequest = {
  subject: '', description: '', priority: 'MEDIUM',
  assignedTo: '', customerId: '', leadId: '', dueAt: '',
}

// ─── Ticket Form Modal ────────────────────────────────────────────────────────

function TicketFormModal({ initial, onClose }: { initial?: TicketResponse; onClose: () => void }) {
  const { mutate: create, isPending: creating } = useCreateTicket()
  const { mutate: update, isPending: updating } = useUpdateTicket()
  const [form, setForm] = useState<TicketRequest>(
    initial
      ? {
          subject: initial.subject,
          description: initial.description ?? '',
          priority: initial.priority,
          assignedTo: initial.assignedTo ?? '',
          customerId: initial.customerId ?? '',
          leadId: initial.leadId ?? '',
          dueAt: initial.dueAt?.slice(0, 16) ?? '',
        }
      : EMPTY_FORM
  )

  const [customerName, setCustomerName] = useState('')
  const [leadName, setLeadName] = useState('')
  const [assignedToName, setAssignedToName] = useState(initial?.assignedToName ?? '')

  const [customerQuery, setCustomerQuery] = useState('')
  const [leadQuery, setLeadQuery] = useState('')
  const [assignedToQuery, setAssignedToQuery] = useState('')

  const { data: customerItems, isFetching: customerLoading } = useCustomerSearch(customerQuery)
  const { data: leadItems, isFetching: leadLoading } = useLeadSearch(leadQuery)
  const { data: teamItems, isFetching: teamLoading } = useTeamSearch(assignedToQuery)

  const set = (key: keyof TicketRequest) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [key]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.subject.trim()) return
    const payload: TicketRequest = {
      ...form,
      description: form.description || undefined,
      assignedTo: form.assignedTo || undefined,
      customerId: form.customerId || undefined,
      leadId: form.leadId || undefined,
      dueAt: form.dueAt || undefined,
    }
    if (initial) {
      update({ id: initial.id, data: payload }, { onSuccess: onClose })
    } else {
      create(payload, { onSuccess: onClose })
    }
  }

  return (
    <Modal open onClose={onClose} title={initial ? 'Edit Ticket' : 'New Ticket'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Subject *" value={form.subject} onChange={set('subject')} placeholder="Ticket subject" />

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
          <textarea value={form.description ?? ''} onChange={set('description')} rows={3}
            placeholder="Optional description"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select label="Priority" value={form.priority ?? 'MEDIUM'}
            onChange={v => setForm(p => ({ ...p, priority: v as TicketPriority }))} options={PRIORITY_OPTIONS} />
          <SearchableSelect
            label="Assigned To"
            placeholder="Search team members…"
            value={form.assignedTo ?? ''}
            displayValue={assignedToName}
            onSelect={(id, item) => {
              setForm(p => ({ ...p, assignedTo: id }))
              setAssignedToName(item.name ?? item.email)
            }}
            onClear={() => {
              setForm(p => ({ ...p, assignedTo: '' }))
              setAssignedToName('')
            }}
            onQueryChange={setAssignedToQuery}
            items={teamItems}
            isLoading={teamLoading}
            renderItem={item => ({ primary: item.name ?? item.email, secondary: item.teamRole })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <SearchableSelect
            label="Customer"
            placeholder="Search customers…"
            value={form.customerId ?? ''}
            displayValue={customerName}
            onSelect={(id, item) => {
              setForm(p => ({ ...p, customerId: id }))
              setCustomerName(item.name || item.waId)
            }}
            onClear={() => {
              setForm(p => ({ ...p, customerId: '' }))
              setCustomerName('')
            }}
            onQueryChange={setCustomerQuery}
            items={customerItems}
            isLoading={customerLoading}
            renderItem={item => ({ primary: item.name || item.waId, secondary: item.phone })}
          />
          <SearchableSelect
            label="Lead"
            placeholder="Search leads…"
            value={form.leadId ?? ''}
            displayValue={leadName}
            onSelect={(id, item) => {
              setForm(p => ({ ...p, leadId: id }))
              setLeadName(item.name)
            }}
            onClear={() => {
              setForm(p => ({ ...p, leadId: '' }))
              setLeadName('')
            }}
            onQueryChange={setLeadQuery}
            items={leadItems}
            isLoading={leadLoading}
            renderItem={item => ({ primary: item.name, secondary: item.phone ?? item.email })}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Due At</label>
          <input type="datetime-local" value={form.dueAt ?? ''}
            onChange={e => setForm(p => ({ ...p, dueAt: e.target.value }))}
            className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={creating || updating}>
            {initial ? 'Save Changes' : 'Create Ticket'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// ─── Ticket Detail Modal ──────────────────────────────────────────────────────

function TicketDetailModal({ ticket, onClose }: { ticket: TicketResponse; onClose: () => void }) {
  const { mutate: updateStatus, isPending: updatingStatus } = useUpdateTicketStatus()
  const { data: comments, isLoading: commentsLoading } = useTicketComments(ticket.id)
  const { mutate: addComment, isPending: posting } = useAddTicketComment(ticket.id)

  const [commentText, setCommentText] = useState('')
  const [isInternal, setIsInternal] = useState(false)

  const handlePostComment = () => {
    if (!commentText.trim()) return
    addComment({ content: commentText, isInternal }, {
      onSuccess: () => { setCommentText(''); setIsInternal(false) },
    })
  }

  return (
    <Modal open onClose={onClose} title={`Ticket ${ticket.ticketNumber}`} size="xl">
      <div className="space-y-5">
        {/* Ticket info */}
        <div className="space-y-3">
          <div>
            <p className="text-lg font-semibold text-slate-900">{ticket.subject}</p>
            {ticket.description && (
              <p className="text-sm text-slate-500 mt-1">{ticket.description}</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            <Badge variant={priorityVariant(ticket.priority)}>{ticket.priority}</Badge>
            <Badge variant={statusVariant(ticket.status)}>{ticket.status.replace('_', ' ')}</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3 text-sm">
            {ticket.assignedToName && (
              <div>
                <span className="text-slate-400">Assigned to</span>
                <p className="text-slate-700 font-medium">{ticket.assignedToName}</p>
              </div>
            )}
            {ticket.dueAt && (
              <div>
                <span className="text-slate-400">Due</span>
                <p className="text-slate-700 font-medium">{formatDateShort(ticket.dueAt)}</p>
              </div>
            )}
            <div>
              <span className="text-slate-400">Created</span>
              <p className="text-slate-700 font-medium">{formatDate(ticket.createdAt)}</p>
            </div>
          </div>
        </div>

        {/* Status change */}
        {ticket.status !== 'CLOSED' && (
          <div className="border-t border-slate-100 pt-4">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Change Status</label>
            <Select
              value={ticket.status}
              onChange={v => updateStatus({ id: ticket.id, status: v as TicketStatus })}
              options={STATUS_OPTIONS}
            />
            {updatingStatus && <p className="text-xs text-slate-400 mt-1">Updating…</p>}
          </div>
        )}

        {/* Comment thread */}
        <div className="border-t border-slate-100 pt-4 space-y-3">
          <p className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
            <MessageSquare className="h-4 w-4" />
            Comments
          </p>

          {commentsLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-14 rounded-lg bg-slate-50 animate-pulse" />
              ))}
            </div>
          ) : !comments?.length ? (
            <p className="text-sm text-slate-400 italic">No comments yet.</p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {(comments as TicketComment[]).map(c => (
                <div key={c.id} className={`rounded-xl p-3 text-sm ${c.isInternal ? 'bg-amber-50 border border-amber-100' : 'bg-slate-50'}`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-slate-700 text-xs">{c.authorEmail}</span>
                    <div className="flex items-center gap-1.5">
                      {c.isInternal && (
                        <Badge variant="yellow"><Lock className="h-2.5 w-2.5" />Internal</Badge>
                      )}
                      <span className="text-xs text-slate-400">{formatDate(c.createdAt)}</span>
                    </div>
                  </div>
                  <p className="text-slate-600">{c.content}</p>
                </div>
              ))}
            </div>
          )}

          {/* Add comment */}
          <div className="space-y-2">
            <textarea
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              rows={2}
              placeholder="Write a comment…"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
            />
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer select-none">
                <input type="checkbox" checked={isInternal} onChange={e => setIsInternal(e.target.checked)}
                  className="rounded border-slate-300" />
                Internal note
              </label>
              <Button size="sm" onClick={handlePostComment} loading={posting} disabled={!commentText.trim()}>
                Post
              </Button>
            </div>
          </div>
        </div>

        {/* Documents */}
        <div className="border-t border-slate-100 pt-4">
          <DocumentsPanel entityType="ticket" entityId={ticket.id} />
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-3">
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Delete Confirm ───────────────────────────────────────────────────────────

function DeleteTicketModal({ ticket, onClose }: { ticket: TicketResponse; onClose: () => void }) {
  const { mutate, isPending } = useDeleteTicket()
  return (
    <Modal open onClose={onClose} title="Delete Ticket" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Delete ticket <strong>{ticket.ticketNumber}</strong>? This cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={isPending}
            onClick={() => mutate(ticket.id, { onSuccess: onClose })}>Delete</Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Tickets Page ─────────────────────────────────────────────────────────────

export function TicketsPage() {
  const [activeTab, setActiveTab] = useState<TabValue>('ALL')
  const [page, setPage] = useState(0)
  const [showCreate, setShowCreate]   = useState(false)
  const [editTicket, setEditTicket]   = useState<TicketResponse | null>(null)
  const [detailTicket, setDetailTicket] = useState<TicketResponse | null>(null)
  const [deleteTicket, setDeleteTicket] = useState<TicketResponse | null>(null)

  const status = activeTab === 'ALL' ? undefined : activeTab
  const { data, isLoading } = useTickets({ status, page, size: 20 })
  const { data: summary } = useTicketSummary()

  const now = new Date()
  const isOverdue = (t: TicketResponse) =>
    !!t.dueAt && new Date(t.dueAt) < now && t.status !== 'RESOLVED' && t.status !== 'CLOSED'

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Tickets</h1>
          <p className="text-sm text-slate-400 mt-0.5">Support and issue tracking</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" />New Ticket
        </Button>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {!summary ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            {[
              { label: 'Open',        value: (summary as Record<string, number>)['open']        ?? 0, color: 'text-red-600',     bg: 'bg-red-50'      },
              { label: 'In Progress', value: (summary as Record<string, number>)['inProgress']  ?? 0, color: 'text-brand-500',   bg: 'bg-brand-50'    },
              { label: 'Resolved',    value: (summary as Record<string, number>)['resolved']    ?? 0, color: 'text-emerald-600', bg: 'bg-emerald-50'  },
              { label: 'Closed',      value: (summary as Record<string, number>)['closed']      ?? 0, color: 'text-slate-500',   bg: 'bg-slate-50'    },
            ].map(s => (
              <div key={s.label} className={`rounded-2xl border border-slate-100 shadow-sm p-4 ${s.bg}`}>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 bg-white rounded-t-2xl overflow-hidden">
        {STATUS_TABS.map(t => (
          <button key={t} onClick={() => { setActiveTab(t); setPage(0) }}
            className={`px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === t
                ? 'text-brand-500 border-b-2 border-brand-500'
                : 'text-slate-500 hover:text-slate-700'
            }`}>
            {t.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-b-2xl rounded-tr-2xl border border-slate-100 shadow-sm overflow-hidden -mt-0">
        {isLoading ? <TableSkeleton rows={8} cols={8} /> : !data?.content?.length ? (
          <EmptyState icon={<Ticket className="h-10 w-10" />} title="No tickets found"
            message="Create a ticket to track support requests and issues"
            action={{ label: 'New Ticket', onClick: () => setShowCreate(true) }} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100">
                  <tr>
                    {['#', 'Subject', 'Priority', 'Status', 'Assigned To', 'Due', 'Created', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.content.map(ticket => {
                    const overdue = isOverdue(ticket)
                    return (
                      <tr key={ticket.id}
                        onClick={() => setDetailTicket(ticket)}
                        className={`hover:bg-slate-50/60 transition-colors cursor-pointer ${overdue ? 'border-l-4 border-l-red-400' : ''}`}>
                        <td className="px-4 py-3.5 text-xs font-mono text-slate-500 whitespace-nowrap">{ticket.ticketNumber}</td>
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-slate-800">{ticket.subject}</p>
                          {ticket.description && (
                            <p className="text-xs text-slate-400 truncate max-w-[200px]">{ticket.description}</p>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Badge variant={priorityVariant(ticket.priority)}>{ticket.priority}</Badge>
                            {ticket.aiCategory && <Badge variant="grey">{ticket.aiCategory}</Badge>}
                          </div>
                        </td>
                        <td className="px-4 py-3.5">
                          <Badge variant={statusVariant(ticket.status)}>{ticket.status.replace('_', ' ')}</Badge>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500">{ticket.assignedToName || '—'}</td>
                        <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                          {ticket.dueAt ? (
                            <span className={overdue ? 'text-red-500 font-medium' : 'text-slate-500'}>
                              {formatDateShort(ticket.dueAt)}
                            </span>
                          ) : '—'}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">{formatDateShort(ticket.createdAt)}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                            <button onClick={() => setEditTicket(ticket)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button onClick={() => setDeleteTicket(ticket)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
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

      {showCreate    && <TicketFormModal onClose={() => setShowCreate(false)} />}
      {editTicket    && <TicketFormModal initial={editTicket} onClose={() => setEditTicket(null)} />}
      {detailTicket  && <TicketDetailModal ticket={detailTicket} onClose={() => setDetailTicket(null)} />}
      {deleteTicket  && <DeleteTicketModal ticket={deleteTicket} onClose={() => setDeleteTicket(null)} />}
    </div>
  )
}
