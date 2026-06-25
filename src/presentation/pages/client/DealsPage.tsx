import { useState } from 'react'
import { Plus, Kanban, Pencil, Trash2 } from 'lucide-react'
import { DocumentsPanel } from '@/presentation/components/client/DocumentsPanel'
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors,
  type DragStartEvent, type DragEndEvent,
} from '@dnd-kit/core'
import { useDroppable, useDraggable } from '@dnd-kit/core'
import {
  useDeals, useDealPipeline, useCreateDeal, useUpdateDeal,
  useMoveDealStage, useDeleteDeal,
} from '@/presentation/hooks/client/useDeals'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'
import { Modal } from '@/presentation/components/ui/Modal'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { SearchableSelect } from '@/presentation/components/ui/SearchableSelect'
import { useCustomerSearch, useTeamSearch } from '@/presentation/hooks/client/useSearch'
import { formatCurrency, formatDateShort } from '@/shared/lib/utils'
import type { DealResponse, DealStage, DealRequest } from '@/shared/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const STAGES: DealStage[] = ['NEW', 'CONTACTED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST']

const STAGE_LABELS: Record<DealStage, string> = {
  NEW: 'New', CONTACTED: 'Contacted', PROPOSAL: 'Proposal',
  NEGOTIATION: 'Negotiation', WON: 'Won', LOST: 'Lost',
}

const STAGE_COLORS: Record<DealStage, string> = {
  NEW:         'border-t-slate-400',
  CONTACTED:   'border-t-brand-400',
  PROPOSAL:    'border-t-yellow-400',
  NEGOTIATION: 'border-t-orange-400',
  WON:         'border-t-emerald-500',
  LOST:        'border-t-red-400',
}

const STAGE_BG: Record<DealStage, string> = {
  NEW: '', CONTACTED: '', PROPOSAL: '', NEGOTIATION: '',
  WON: 'bg-emerald-50/60', LOST: 'bg-red-50/40',
}

const priorityVariant = (p: string): 'red' | 'yellow' | 'grey' =>
  ({ HIGH: 'red', MEDIUM: 'yellow', LOW: 'grey' } as Record<string, 'red' | 'yellow' | 'grey'>)[p] ?? 'grey'

const PRIORITY_OPTIONS = [
  { value: 'LOW', label: 'Low' }, { value: 'MEDIUM', label: 'Medium' }, { value: 'HIGH', label: 'High' },
]

const STAGE_OPTIONS = STAGES.map(s => ({ value: s, label: STAGE_LABELS[s] }))

const EMPTY_FORM: DealRequest = {
  title: '', value: undefined, stage: 'NEW', priority: 'MEDIUM',
  customerId: '', leadId: '', assignedTo: '', expectedCloseDate: '', notes: '',
}

// ─── Draggable Deal Card ──────────────────────────────────────────────────────

function DealCard({
  deal, onEdit, onDelete, isDragging = false,
}: {
  deal: DealResponse
  onEdit: (d: DealResponse) => void
  onDelete: (d: DealResponse) => void
  isDragging?: boolean
}) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: deal.id })

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white rounded-xl border shadow-sm p-3 space-y-2.5 transition-shadow touch-none select-none
        ${isDragging ? 'opacity-40' : 'border-slate-100 hover:shadow-md cursor-grab active:cursor-grabbing'}`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-semibold text-slate-800 leading-tight flex-1">{deal.title}</p>
        <button
          onPointerDown={e => e.stopPropagation()}
          onClick={e => { e.stopPropagation(); onDelete(deal) }}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors">
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      {deal.value != null && (
        <p className="text-sm font-bold text-brand-500">{formatCurrency(deal.value)}</p>
      )}

      <div className="flex items-center flex-wrap gap-1.5">
        <Badge variant={priorityVariant(deal.priority)}>{deal.priority}</Badge>
        {deal.assignedToName && <span className="text-xs text-slate-400">{deal.assignedToName}</span>}
      </div>

      {deal.expectedCloseDate && (
        <p className="text-xs text-slate-400">Close: {formatDateShort(deal.expectedCloseDate)}</p>
      )}

      <div className="flex items-center justify-end pt-1 border-t border-slate-50">
        <button
          onPointerDown={e => e.stopPropagation()}
          onClick={e => { e.stopPropagation(); onEdit(deal) }}
          className="flex items-center gap-1 text-xs text-slate-400 hover:text-brand-500 transition-colors">
          <Pencil className="h-3 w-3" />Edit
        </button>
      </div>
    </div>
  )
}

// ─── Drag Overlay Card (ghost while dragging) ─────────────────────────────────

function DragOverlayCard({ deal }: { deal: DealResponse }) {
  return (
    <div className="bg-white rounded-xl border border-brand-200 shadow-xl p-3 space-y-2.5 rotate-2 opacity-95 cursor-grabbing">
      <p className="text-sm font-semibold text-slate-800 leading-tight">{deal.title}</p>
      {deal.value != null && <p className="text-sm font-bold text-brand-500">{formatCurrency(deal.value)}</p>}
      <div className="flex items-center gap-1.5">
        <Badge variant={priorityVariant(deal.priority)}>{deal.priority}</Badge>
      </div>
    </div>
  )
}

// ─── Droppable Kanban Column ──────────────────────────────────────────────────

function KanbanColumn({
  stage, deals, pipelineCount, pipelineValue, isLoading,
  onEdit, onDelete, activeDealId,
}: {
  stage: DealStage
  deals: DealResponse[]
  pipelineCount: number
  pipelineValue: number
  isLoading: boolean
  onEdit: (d: DealResponse) => void
  onDelete: (d: DealResponse) => void
  activeDealId: string | null
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage })

  return (
    <div className={`flex flex-col rounded-2xl border border-slate-100 shadow-sm overflow-hidden min-w-[220px] flex-1 ${STAGE_BG[stage]}`}>
      <div className={`px-4 py-3 border-b border-slate-100 border-t-4 bg-white ${STAGE_COLORS[stage]}`}>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-slate-700">{STAGE_LABELS[stage]}</span>
          <span className="text-xs font-medium text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">{pipelineCount}</span>
        </div>
        {pipelineValue > 0 && (
          <p className="text-xs text-slate-500 mt-0.5">{formatCurrency(pipelineValue)}</p>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 p-3 space-y-2 overflow-y-auto max-h-[calc(100vh-280px)] transition-colors rounded-b-2xl
          ${isOver ? 'bg-brand-50/60 ring-2 ring-inset ring-brand-300' : ''}`}
      >
        {isLoading ? (
          Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-xl" />)
        ) : !deals.length && !isOver ? (
          <p className="text-xs text-slate-400 text-center py-4">No deals</p>
        ) : (
          deals.map(deal => (
            <DealCard
              key={deal.id}
              deal={deal}
              onEdit={onEdit}
              onDelete={onDelete}
              isDragging={deal.id === activeDealId}
            />
          ))
        )}
        {isOver && (
          <div className="h-16 rounded-xl border-2 border-dashed border-brand-300 bg-brand-50/40" />
        )}
      </div>
    </div>
  )
}

// ─── Deal Form Modal ──────────────────────────────────────────────────────────

function DealFormModal({ initial, onClose }: { initial?: DealResponse; onClose: () => void }) {
  const { mutate: create, isPending: creating } = useCreateDeal()
  const { mutate: update, isPending: updating } = useUpdateDeal()
  const [tab, setTab] = useState<'details' | 'documents'>('details')
  const [form, setForm] = useState<DealRequest>(
    initial
      ? {
          title: initial.title, value: initial.value, stage: initial.stage,
          priority: initial.priority, customerId: initial.customerId ?? '',
          leadId: initial.leadId ?? '', assignedTo: initial.assignedTo ?? '',
          expectedCloseDate: initial.expectedCloseDate?.slice(0, 10) ?? '',
          notes: initial.notes ?? '',
        }
      : EMPTY_FORM
  )
  const [customerName, setCustomerName] = useState('')
  const [assignedToName, setAssignedToName] = useState(initial?.assignedToName ?? '')
  const [customerQuery, setCustomerQuery] = useState('')
  const [assignedQuery, setAssignedQuery] = useState('')
  const { data: customerResults, isLoading: customersLoading } = useCustomerSearch(customerQuery)
  const { data: teamResults, isLoading: teamLoading } = useTeamSearch(assignedQuery)

  const set = (key: keyof DealRequest) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [key]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    const payload: DealRequest = {
      ...form,
      value: form.value ? Number(form.value) : undefined,
      customerId: form.customerId || undefined,
      leadId: form.leadId || undefined,
      assignedTo: form.assignedTo || undefined,
      expectedCloseDate: form.expectedCloseDate || undefined,
      notes: form.notes || undefined,
    }
    if (initial) {
      update({ id: initial.id, data: payload }, { onSuccess: onClose })
    } else {
      create(payload, { onSuccess: onClose })
    }
  }

  return (
    <Modal open onClose={onClose} title={initial ? 'Edit Deal' : 'New Deal'} size="lg">
      {initial && (
        <div className="flex border-b border-slate-100 -mt-1 mb-4">
          {(['details', 'documents'] as const).map(t => (
            <button key={t} type="button" onClick={() => setTab(t)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors capitalize ${
                tab === t ? 'text-brand-500 border-b-2 border-brand-500' : 'text-slate-500 hover:text-slate-700'
              }`}>
              {t}
            </button>
          ))}
        </div>
      )}

      {tab === 'documents' && initial ? (
        <div className="space-y-4">
          <DocumentsPanel entityType="deal" entityId={initial.id} />
          <div className="flex justify-end border-t border-slate-100 pt-3">
            <Button type="button" variant="secondary" onClick={onClose}>Close</Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Title *" value={form.title} onChange={set('title')} placeholder="Deal title" />

          <div className="grid grid-cols-2 gap-4">
            <Input label="Value (₹)" type="number" value={form.value ?? ''} onChange={set('value')} placeholder="0" />
            <Select label="Stage" value={form.stage ?? 'NEW'}
              onChange={v => setForm(p => ({ ...p, stage: v as DealStage }))} options={STAGE_OPTIONS} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select label="Priority" value={form.priority ?? 'MEDIUM'}
              onChange={v => setForm(p => ({ ...p, priority: v }))} options={PRIORITY_OPTIONS} />
            <SearchableSelect
              label="Assigned To"
              placeholder="Search team members…"
              value={form.assignedTo ?? ''}
              displayValue={assignedToName}
              onSelect={(id, item) => { setForm(p => ({ ...p, assignedTo: id })); setAssignedToName(item.name ?? item.email) }}
              onClear={() => { setForm(p => ({ ...p, assignedTo: '' })); setAssignedToName('') }}
              onQueryChange={setAssignedQuery}
              items={teamResults}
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
              onSelect={(id, item) => { setForm(p => ({ ...p, customerId: id })); setCustomerName(item.name || item.waId) }}
              onClear={() => { setForm(p => ({ ...p, customerId: '' })); setCustomerName('') }}
              onQueryChange={setCustomerQuery}
              items={customerResults}
              isLoading={customersLoading}
              renderItem={item => ({ primary: item.name || item.waId, secondary: item.phone })}
            />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Expected Close</label>
              <input type="date" value={form.expectedCloseDate ?? ''}
                onChange={e => setForm(p => ({ ...p, expectedCloseDate: e.target.value }))}
                className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
            <textarea value={form.notes ?? ''} onChange={set('notes')} rows={3}
              placeholder="Optional notes..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={creating || updating}>
              {initial ? 'Save Changes' : 'Create Deal'}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  )
}

// ─── Delete Confirm ───────────────────────────────────────────────────────────

function DeleteDealModal({ deal, onClose }: { deal: DealResponse; onClose: () => void }) {
  const { mutate, isPending } = useDeleteDeal()
  return (
    <Modal open onClose={onClose} title="Delete Deal" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">Delete <strong>{deal.title}</strong>? This cannot be undone.</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={isPending}
            onClick={() => mutate(deal.id, { onSuccess: onClose })}>Delete</Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Deals Page ───────────────────────────────────────────────────────────────

export function DealsPage() {
  const { data: allDeals, isLoading } = useDeals({ size: 200 })
  const { data: pipeline } = useDealPipeline()
  const { mutate: moveStage } = useMoveDealStage()

  const [showCreate, setShowCreate] = useState(false)
  const [editDeal,   setEditDeal]   = useState<DealResponse | null>(null)
  const [deleteDeal, setDeleteDeal] = useState<DealResponse | null>(null)
  const [activeDeal, setActiveDeal] = useState<DealResponse | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  )

  const dealsByStage = (stage: DealStage) =>
    allDeals?.content?.filter(d => d.stage === stage) ?? []

  const stageStats = (stage: DealStage) =>
    pipeline?.stages?.[stage] ?? { count: 0, value: 0 }

  const handleDragStart = ({ active }: DragStartEvent) => {
    const deal = allDeals?.content?.find(d => d.id === active.id)
    if (deal) setActiveDeal(deal)
  }

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveDeal(null)
    if (!over || !active) return
    const targetStage = over.id as DealStage
    const deal = allDeals?.content?.find(d => d.id === active.id)
    if (deal && deal.stage !== targetStage) {
      moveStage({ id: deal.id, stage: targetStage })
    }
  }

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Deals</h1>
          <p className="text-sm text-slate-400 mt-0.5">Drag cards between columns to move stage</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" />New Deal
        </Button>
      </div>

      {!isLoading && !allDeals?.content?.length ? (
        <EmptyState icon={<Kanban className="h-10 w-10" />} title="No deals yet"
          message="Create your first deal to start tracking your sales pipeline"
          action={{ label: 'New Deal', onClick: () => setShowCreate(true) }} />
      ) : (
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4">
            {STAGES.map(stage => (
              <KanbanColumn
                key={stage}
                stage={stage}
                deals={dealsByStage(stage)}
                pipelineCount={stageStats(stage).count}
                pipelineValue={stageStats(stage).value}
                isLoading={isLoading}
                onEdit={setEditDeal}
                onDelete={setDeleteDeal}
                activeDealId={activeDeal?.id ?? null}
              />
            ))}
          </div>

          <DragOverlay dropAnimation={{ duration: 150, easing: 'ease' }}>
            {activeDeal ? <DragOverlayCard deal={activeDeal} /> : null}
          </DragOverlay>
        </DndContext>
      )}

      {showCreate && <DealFormModal onClose={() => setShowCreate(false)} />}
      {editDeal   && <DealFormModal initial={editDeal} onClose={() => setEditDeal(null)} />}
      {deleteDeal && <DeleteDealModal deal={deleteDeal} onClose={() => setDeleteDeal(null)} />}
    </div>
  )
}
