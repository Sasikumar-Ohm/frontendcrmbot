import { useState, useRef } from 'react'
import { Plus, Users2, Pencil, Trash2, ChevronDown, GitBranch, UserCheck, Upload, Sparkles } from 'lucide-react'
import {
  useLeads, useLeadFilters, useCreateLead, useUpdateLead,
  useUpdateLeadStatus, useDeleteLead, useAssignLead, useImportLeads,
} from '@/presentation/hooks/client/useLeads'
import { useConvertLeadToDeal } from '@/presentation/hooks/client/useDeals'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'
import { Modal } from '@/presentation/components/ui/Modal'
import { Pagination } from '@/presentation/components/ui/Pagination'
import { TableSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { SearchableSelect } from '@/presentation/components/ui/SearchableSelect'
import { LeadAiPanel } from '@/presentation/components/client/LeadAiPanel'
import { useTeamSearch, useCompanySearch } from '@/presentation/hooks/client/useSearch'
import { formatDate, formatDateShort } from '@/shared/lib/utils'
import type { LeadResponse, LeadFormData, LeadStatus, LeadSource } from '@/shared/types/lead'

// ─── Constants ───────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { value: 'ALL',       label: 'All Statuses' },
  { value: 'NEW',       label: 'New'          },
  { value: 'CONTACTED', label: 'Contacted'    },
  { value: 'QUALIFIED', label: 'Qualified'    },
  { value: 'CONVERTED', label: 'Converted'    },
  { value: 'LOST',      label: 'Lost'         },
]

const STATUS_CHANGE_OPTIONS = STATUS_OPTIONS.slice(1)

const SOURCE_OPTIONS = [
  { value: 'MANUAL',       label: 'Manual'       },
  { value: 'WHATSAPP',     label: 'WhatsApp'     },
  { value: 'PRODUCT_LINK', label: 'Product Link' },
  { value: 'BROADCAST',    label: 'Broadcast'    },
  { value: 'WEBSITE_FORM', label: 'Website Form' },
]

const STATUS_FLOW: LeadStatus[] = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED']

const statusVariant = (s: LeadStatus) => {
  const m: Record<LeadStatus, 'grey' | 'yellow' | 'blue' | 'green' | 'red'> = {
    NEW: 'grey', CONTACTED: 'yellow', QUALIFIED: 'blue', CONVERTED: 'green', LOST: 'red',
  }
  return m[s]
}

const EMPTY_FORM: LeadFormData = {
  name: '', phone: '', waId: '', productId: '',
  message: '', notes: '', source: 'MANUAL', followUpAt: '',
  email: '', assignedTo: '',
}

// ─── Lead Form Modal ──────────────────────────────────────────────────────────

function LeadFormModal({
  initial, onClose,
}: { initial?: LeadResponse; onClose: () => void }) {
  const { mutate: create, isPending: creating } = useCreateLead()
  const { mutate: update, isPending: updating } = useUpdateLead()

  const [form, setForm] = useState<LeadFormData>(
    initial
      ? {
          name:       initial.name,
          phone:      initial.phone,
          waId:       initial.waId,
          productId:  initial.productId ?? '',
          message:    initial.message,
          notes:      initial.notes,
          source:     initial.source,
          followUpAt: initial.followUpAt?.slice(0, 16) ?? '',
          email:      initial.email ?? '',
          assignedTo: initial.assignedTo ?? '',
        }
      : EMPTY_FORM
  )
  const [errors, setErrors] = useState<Partial<Record<keyof LeadFormData, string>>>({})
  const [assignedToName, setAssignedToName] = useState(initial?.assignedToName ?? '')
  const [companyName, setCompanyName] = useState('')
  const [assignedQuery, setAssignedQuery] = useState('')
  const [companyQuery, setCompanyQuery] = useState('')
  const { data: teamResults, isLoading: teamLoading } = useTeamSearch(assignedQuery)
  const { data: companyResults, isLoading: companyLoading } = useCompanySearch(companyQuery)

  const set = (key: keyof LeadFormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [key]: e.target.value }))

  const validate = () => {
    const e: typeof errors = {}
    if (!form.name.trim() && !form.phone.trim() && !form.waId.trim())
      e.name = 'At least one of Name, Phone, or WhatsApp ID is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    const payload: LeadFormData = {
      ...form,
      productId:  form.productId  || undefined,
      followUpAt: form.followUpAt || undefined,
    }
    if (initial) {
      update({ id: initial.id, data: payload }, { onSuccess: onClose })
    } else {
      create(payload, { onSuccess: onClose })
    }
  }

  const isPending = creating || updating

  return (
    <Modal
      open onClose={onClose}
      title={initial ? 'Edit Lead' : 'New Lead'}
      description={initial ? 'Update lead information' : 'Add a new lead manually'}
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Status stepper — edit only */}
        {initial && (
          <div className="flex items-center gap-1 pb-2">
            {STATUS_FLOW.map((s, i) => {
              const idx = STATUS_FLOW.indexOf(initial.status as LeadStatus)
              return (
                <div key={s} className="flex flex-col items-center flex-1">
                  <div className={`h-2 w-full rounded-full ${i <= idx ? 'bg-brand-500' : 'bg-slate-200'}`} />
                  <span className="text-[10px] text-slate-500 mt-1">{s}</span>
                </div>
              )
            })}
            {initial.status === 'LOST' && (
              <div className="flex flex-col items-center flex-1">
                <div className="h-2 w-full rounded-full bg-red-400" />
                <span className="text-[10px] text-red-500 mt-1">LOST</span>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Name" value={form.name} onChange={set('name')}
            placeholder="Customer name" error={errors.name} />
          <Input label="Phone" value={form.phone} onChange={set('phone')}
            placeholder="+91 9876543210" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="WhatsApp ID" value={form.waId} onChange={set('waId')}
            placeholder="919876543210" hint="Without + prefix" />
          <Input label="Product ID" value={form.productId ?? ''} onChange={set('productId')}
            placeholder="Optional product UUID" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Message</label>
          <textarea value={form.message} rows={2}
            onChange={set('message')}
            placeholder="Initial message from lead"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
          <textarea value={form.notes} rows={2}
            onChange={set('notes')}
            placeholder="Internal notes about this lead"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select label="Source" value={form.source}
            onChange={v => setForm(p => ({ ...p, source: v as LeadSource }))}
            options={SOURCE_OPTIONS} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Follow-up Date</label>
            <input type="datetime-local" value={form.followUpAt ?? ''}
              onChange={e => setForm(p => ({ ...p, followUpAt: e.target.value }))}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Email" type="email" value={form.email ?? ''} onChange={set('email')}
            placeholder="lead@example.com" />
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

        <SearchableSelect
          label="Company"
          placeholder="Search companies…"
          value={form.companyId ?? ''}
          displayValue={companyName}
          onSelect={(id, item) => { setForm(p => ({ ...p, companyId: id })); setCompanyName(item.name) }}
          onClear={() => { setForm(p => ({ ...p, companyId: '' })); setCompanyName('') }}
          onQueryChange={setCompanyQuery}
          items={companyResults}
          isLoading={companyLoading}
          renderItem={item => ({ primary: item.name, secondary: item.industry ?? item.website })}
        />

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isPending}>
            {initial ? 'Save Changes' : 'Create Lead'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// ─── Status Change Dropdown ───────────────────────────────────────────────────

function StatusDropdown({ lead }: { lead: LeadResponse }) {
  const { mutate, isPending, variables } = useUpdateLeadStatus()
  const [open, setOpen] = useState(false)
  const isChanging = isPending && variables?.id === lead.id

  return (
    <div className="relative">
      <button
        onClick={e => { e.stopPropagation(); setOpen(o => !o) }}
        disabled={isChanging}
        className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 transition-colors disabled:opacity-40"
      >
        <ChevronDown className="h-3 w-3" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-6 z-20 w-36 bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
            {STATUS_CHANGE_OPTIONS.map(opt => (
              <button key={opt.value}
                onClick={e => {
                  e.stopPropagation()
                  mutate({ id: lead.id, status: opt.value as LeadStatus })
                  setOpen(false)
                }}
                className={`w-full text-left px-3 py-2 text-xs font-medium transition-colors hover:bg-slate-50 ${lead.status === opt.value ? 'text-brand-500' : 'text-slate-700'}`}>
                {opt.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ─── Delete Confirm ───────────────────────────────────────────────────────────

function DeleteConfirmModal({ lead, onClose }: { lead: LeadResponse; onClose: () => void }) {
  const { mutate, isPending } = useDeleteLead()
  return (
    <Modal open onClose={onClose} title="Delete Lead" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Are you sure you want to delete <strong>{lead.name || lead.phone || lead.waId}</strong>? This cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={isPending}
            onClick={() => mutate(lead.id, { onSuccess: onClose })}>
            Delete
          </Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Assign Lead Modal ────────────────────────────────────────────────────────

function AssignLeadModal({ lead, onClose }: { lead: LeadResponse; onClose: () => void }) {
  const [teamMemberId, setTeamMemberId] = useState('')
  const { mutate, isPending } = useAssignLead()
  return (
    <Modal open onClose={onClose} title="Assign Lead" size="sm">
      <div className="space-y-4">
        <Input label="Team Member ID" value={teamMemberId}
          onChange={e => setTeamMemberId(e.target.value)}
          placeholder="UUID of team member" />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button loading={isPending} disabled={!teamMemberId.trim()}
            onClick={() => mutate({ id: lead.id, teamMemberId }, { onSuccess: onClose })}>
            Assign
          </Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Leads Page ───────────────────────────────────────────────────────────────

export function LeadsPage() {
  const { filters, setStatus, setDateRange, setPage, reset } = useLeadFilters()
  const { data, isLoading } = useLeads()
  const [showCreate, setShowCreate]   = useState(false)
  const [editLead,   setEditLead]     = useState<LeadResponse | null>(null)
  const [deleteLead, setDeleteLead]   = useState<LeadResponse | null>(null)
  const [assignLead, setAssignLead]   = useState<LeadResponse | null>(null)
  const [aiLead,     setAiLead]       = useState<LeadResponse | null>(null)
  const { mutate: convertToDeal, isPending: converting, variables: convertingId } = useConvertLeadToDeal()
  const { mutate: importLeads, isPending: importing } = useImportLeads()
  const importRef = useRef<HTMLInputElement>(null)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Leads</h1>
          <p className="text-sm text-slate-400 mt-0.5">Track and manage potential customers</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" loading={importing} onClick={() => importRef.current?.click()}>
            <Upload className="h-4 w-4" />Import Excel
          </Button>
          <input ref={importRef} type="file" accept=".xlsx,.xls" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) importLeads(f); e.target.value = '' }} />
          <Button onClick={() => setShowCreate(true)}>
            <Plus className="h-4 w-4" />New Lead
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="w-44">
            <Select label="Status" value={filters.status || 'ALL'} onChange={setStatus} options={STATUS_OPTIONS} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">From</label>
            <input type="date" value={filters.from}
              onChange={e => setDateRange(e.target.value, filters.to)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">To</label>
            <input type="date" value={filters.to}
              onChange={e => setDateRange(filters.from, e.target.value)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
          {(filters.status || filters.from || filters.to) && (
            <Button variant="ghost" size="sm" onClick={reset}>Clear filters</Button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? <TableSkeleton rows={8} cols={8} /> : !data?.content?.length ? (
          <EmptyState icon={<Users2 className="h-10 w-10" />} title="No leads yet"
            message="Create a lead manually or they'll appear automatically from WhatsApp interactions"
            action={{ label: 'New Lead', onClick: () => setShowCreate(true) }} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100">
                  <tr>
                    {['Name', 'Phone', 'WA ID', 'Status', 'Source', 'Assigned To', 'Follow-up', 'Created', 'Actions', ''].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.content.map(lead => (
                    <tr key={lead.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">{lead.name || '—'}</p>
                        {lead.message && (
                          <p className="text-xs text-slate-400 truncate max-w-[140px]">{lead.message}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-slate-600 text-xs whitespace-nowrap">{lead.phone || '—'}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500">{lead.waId || '—'}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <Badge variant={statusVariant(lead.status)} dot>{lead.status}</Badge>
                          <StatusDropdown lead={lead} />
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="grey">{lead.source.replace('_', ' ')}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {lead.assignedToName || '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {lead.followUpAt ? formatDateShort(lead.followUpAt) : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-400 whitespace-nowrap">
                        {formatDate(lead.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setEditLead(lead)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => setAssignLead(lead)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-indigo-50 hover:text-indigo-500 transition-colors">
                            <UserCheck className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => setAiLead(lead)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-purple-50 hover:text-purple-500 transition-colors"
                            title="AI insights">
                            <Sparkles className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => setDeleteLead(lead)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {lead.status !== 'CONVERTED' && (
                          <button
                            onClick={() => convertToDeal(lead.id)}
                            disabled={converting && convertingId === lead.id}
                            className="flex items-center gap-1 text-xs font-medium text-brand-500 hover:text-brand-700 disabled:opacity-40 transition-colors whitespace-nowrap">
                            <GitBranch className="h-3.5 w-3.5" />
                            Convert to Deal
                          </button>
                        )}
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

      {showCreate && <LeadFormModal onClose={() => setShowCreate(false)} />}
      {editLead   && <LeadFormModal initial={editLead} onClose={() => setEditLead(null)} />}
      {deleteLead && <DeleteConfirmModal lead={deleteLead} onClose={() => setDeleteLead(null)} />}
      {assignLead && <AssignLeadModal lead={assignLead} onClose={() => setAssignLead(null)} />}
      {aiLead     && <LeadAiPanel lead={aiLead} onClose={() => setAiLead(null)} />}
    </div>
  )
}
