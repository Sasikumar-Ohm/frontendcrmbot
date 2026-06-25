import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ShoppingCart, RefreshCw, StickyNote, Users2,
  BellOff, Clock, Pencil, Trash2, Plus, Check, X,
} from 'lucide-react'
import {
  useCustomerDetail,
  useCustomerNotes, useAddCustomerNote, useUpdateCustomerNote, useDeleteCustomerNote,
  useCustomerTimeline,
} from '@/presentation/hooks/client/useCustomers'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Skeleton, TableSkeleton } from '@/presentation/components/ui/Skeleton'
import { formatCurrency, formatDate, formatDateShort } from '@/shared/lib/utils'
import { DocumentsPanel } from '@/presentation/components/client/DocumentsPanel'
import type { CustomerNoteResponse, CustomerActivityResponse } from '@/shared/types'
import { formatDistanceToNow } from 'date-fns'

// ─── Helpers ──────────────────────────────────────────────────────────────────

const orderStatusVariant = (s: string) => {
  const m: Record<string, 'yellow' | 'blue' | 'purple' | 'green' | 'red'> = {
    PENDING: 'yellow', CONFIRMED: 'blue', DISPATCHED: 'purple', DELIVERED: 'green', CANCELLED: 'red',
  }
  return m[s] ?? 'grey'
}

function timelineIcon(type: string) {
  const cls = 'h-4 w-4'
  switch (type) {
    case 'ORDER_PLACED':   return <ShoppingCart className={cls} />
    case 'ORDER_UPDATED':  return <RefreshCw    className={cls} />
    case 'NOTE_ADDED':     return <StickyNote   className={cls} />
    case 'LEAD_CREATED':   return <Users2       className={cls} />
    case 'OPTED_OUT':      return <BellOff      className={cls} />
    default:               return <Clock        className={cls} />
  }
}

function timelineColor(type: string) {
  switch (type) {
    case 'ORDER_PLACED':   return 'bg-brand-50 text-brand-500'
    case 'ORDER_UPDATED':  return 'bg-yellow-50 text-yellow-600'
    case 'NOTE_ADDED':     return 'bg-purple-50 text-purple-600'
    case 'LEAD_CREATED':   return 'bg-emerald-50 text-emerald-600'
    case 'OPTED_OUT':      return 'bg-red-50 text-red-500'
    default:               return 'bg-slate-100 text-slate-500'
  }
}

function relativeTime(dateStr: string) {
  try {
    const normalized = dateStr.endsWith('Z') ? dateStr : dateStr + 'Z'
    return formatDistanceToNow(new Date(normalized), { addSuffix: true })
  } catch {
    return dateStr
  }
}

// ─── Timeline Tab ─────────────────────────────────────────────────────────────

function TimelineTab({ customerId }: { customerId: string }) {
  const [page, setPage] = useState(0)
  const { data, isLoading } = useCustomerTimeline(customerId, page)

  return (
    <div className="space-y-3">
      {isLoading ? (
        Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex gap-3 items-start">
            <Skeleton className="h-8 w-8 rounded-xl shrink-0" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))
      ) : !data?.content?.length ? (
        <p className="text-sm text-slate-400 text-center py-8">No activity yet</p>
      ) : (
        <>
          {data.content.map((event: CustomerActivityResponse) => (
            <div key={event.id} className="flex gap-3 items-start">
              <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${timelineColor(event.type)}`}>
                {timelineIcon(event.type)}
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <p className="text-sm text-slate-700">{event.description}</p>
                <p className="text-xs text-slate-400 mt-0.5">{relativeTime(event.createdAt)}</p>
              </div>
            </div>
          ))}
          {(data.totalPages > 1) && (
            <div className="flex justify-center gap-2 pt-2">
              <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Prev</Button>
              <span className="text-xs text-slate-500 self-center">{page + 1} / {data.totalPages}</span>
              <Button size="sm" variant="outline" disabled={page >= data.totalPages - 1} onClick={() => setPage(p => p + 1)}>Next</Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// ─── Notes Tab ────────────────────────────────────────────────────────────────

function NoteItem({
  note, customerId,
}: { note: CustomerNoteResponse; customerId: string }) {
  const [editing, setEditing] = useState(false)
  const [content, setContent] = useState(note.content)
  const { mutate: update, isPending: saving } = useUpdateCustomerNote(customerId)
  const { mutate: del, isPending: deleting }  = useDeleteCustomerNote(customerId)

  const save = () => {
    if (!content.trim()) return
    update({ noteId: note.id, content: content.trim() }, { onSuccess: () => setEditing(false) })
  }

  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 space-y-2">
      {editing ? (
        <>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
          />
          <div className="flex gap-2">
            <Button size="sm" loading={saving} onClick={save}><Check className="h-3.5 w-3.5" />Save</Button>
            <Button size="sm" variant="secondary" onClick={() => { setEditing(false); setContent(note.content) }}>
              <X className="h-3.5 w-3.5" />Cancel
            </Button>
          </div>
        </>
      ) : (
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm text-slate-700 flex-1 whitespace-pre-wrap">{note.content}</p>
          <div className="flex gap-1 shrink-0">
            <button onClick={() => setEditing(true)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => del(note.id)} disabled={deleting}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors disabled:opacity-40">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <span>{note.createdBy}</span>
        <span>·</span>
        <span>{relativeTime(note.createdAt)}</span>
      </div>
    </div>
  )
}

function NotesTab({ customerId }: { customerId: string }) {
  const { data: notes, isLoading } = useCustomerNotes(customerId)
  const { mutate: addNote, isPending: adding } = useAddCustomerNote(customerId)
  const [newContent, setNewContent] = useState('')

  const handleAdd = () => {
    if (!newContent.trim()) return
    addNote(newContent.trim(), { onSuccess: () => setNewContent('') })
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <textarea
          value={newContent}
          onChange={e => setNewContent(e.target.value)}
          rows={3}
          placeholder="Add a note..."
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
        />
        <Button size="sm" loading={adding} disabled={!newContent.trim()} onClick={handleAdd}>
          <Plus className="h-4 w-4" />Add Note
        </Button>
      </div>

      {isLoading ? (
        Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-xl" />)
      ) : !notes?.length ? (
        <p className="text-sm text-slate-400 text-center py-6">No notes yet</p>
      ) : (
        notes.map(note => <NoteItem key={note.id} note={note} customerId={customerId} />)
      )}
    </div>
  )
}

// ─── Customer Detail Page ─────────────────────────────────────────────────────

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data, isLoading } = useCustomerDetail(id!)
  const [tab, setTab] = useState<'timeline' | 'notes' | 'documents'>('timeline')
  const customer = data?.customer

  return (
    <div className="p-6 space-y-5">
      <button onClick={() => navigate('/dashboard/customers')}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors">
        <ArrowLeft className="h-4 w-4" />Back to Customers
      </button>

      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-1 space-y-4">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-64 w-full rounded-2xl" />
          </div>
          <div className="lg:col-span-2"><Skeleton className="h-96 w-full rounded-2xl" /></div>
        </div>
      ) : !customer ? (
        <p className="text-sm text-slate-500 text-center py-16">Customer not found.</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left column */}
          <div className="lg:col-span-1 space-y-4">
            {/* Info card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100">
                  <span className="text-xl font-bold text-brand-500">
                    {(customer.name || customer.waId).charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">{customer.name || 'Unknown'}</h2>
                  <p className="text-sm text-slate-400">{customer.phone || customer.waId}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 p-3 text-center">
                  <p className="text-xl font-bold text-slate-900">{customer.totalOrders}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Total Orders</p>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-center">
                  <p className="text-sm font-bold text-brand-500">{formatCurrency(customer.totalSpent)}</p>
                  <p className="text-xs text-slate-500 mt-0.5">Total Spent</p>
                </div>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">WA ID</span>
                  <span className="font-mono text-xs text-slate-700">{customer.waId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Last Order</span>
                  <span className="text-slate-700">{customer.lastOrderAt ? formatDateShort(customer.lastOrderAt) : '—'}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Status</span>
                  <Badge variant={customer.optedOut ? 'red' : 'green'} dot>
                    {customer.optedOut ? 'Opted Out' : 'Active'}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Joined</span>
                  <span className="text-slate-700">{formatDateShort(customer.createdAt)}</span>
                </div>
              </div>
            </div>

            {/* Order history */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100">
                <h3 className="text-sm font-semibold text-slate-700">Order History</h3>
              </div>
              {!data?.orders?.length ? (
                <p className="text-sm text-slate-400 text-center py-6">No orders</p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {data.orders.map(order => (
                    <div key={order.id} className="px-4 py-3 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-slate-900">#{order.orderNumber}</span>
                        <Badge variant={orderStatusVariant(order.status)}>{order.status}</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400 truncate max-w-[140px]">
                          {order.itemsJson.map(i => i.name).join(', ')}
                        </span>
                        <span className="text-xs font-semibold text-slate-700">{formatCurrency(order.totalAmount)}</span>
                      </div>
                      <p className="text-xs text-slate-400">{formatDate(order.createdAt)}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right column */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              <div className="flex border-b border-slate-100">
                {(['timeline', 'notes', 'documents'] as const).map(t => (
                  <button key={t} onClick={() => setTab(t)}
                    className={`flex-1 px-4 py-3 text-sm font-medium transition-colors capitalize ${
                      tab === t ? 'text-brand-500 border-b-2 border-brand-500 bg-brand-50/40' : 'text-slate-500 hover:text-slate-700'
                    }`}>
                    {t}
                  </button>
                ))}
              </div>
              <div className="p-5">
                {tab === 'timeline' ? (
                  <TimelineTab customerId={id!} />
                ) : tab === 'notes' ? (
                  <NotesTab customerId={id!} />
                ) : (
                  <DocumentsPanel entityType="customer" entityId={id!} />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
