import { useState } from 'react'
import { Plus, Building2, Pencil, Trash2, CreditCard, Receipt, IndianRupee } from 'lucide-react'
import {
  useClients, useClientsPagination,
  useCreateClient, useUpdateClient, useDeleteClient,
} from '@/presentation/hooks/admin/useClients'
import {
  useTenantPayments, useRecordPayment, useDeletePayment,
} from '@/presentation/hooks/admin/useTenantPayments'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'
import { Switch } from '@/presentation/components/ui/Switch'
import { Modal } from '@/presentation/components/ui/Modal'
import { Pagination } from '@/presentation/components/ui/Pagination'
import { TableSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { formatDate, formatDateShort, formatCurrency, formatNumber } from '@/shared/lib/utils'
import type { TenantResponse, CreateClientFormData, Plan, PlanStatus, TenantPaymentRequest } from '@/shared/types'

const planVariant  = (p: Plan):       'grey' | 'blue' | 'gold'        => ({ BASIC: 'grey', PRO: 'blue', ENTERPRISE: 'gold' }[p]        as any)
const statusVariant= (s: PlanStatus): 'green' | 'yellow' | 'red'      => ({ ACTIVE: 'green', TRIAL: 'yellow', SUSPENDED: 'red' }[s]    as any)

const PLAN_OPTIONS   = [{ value: 'BASIC', label: 'Basic' }, { value: 'PRO', label: 'Pro' }, { value: 'ENTERPRISE', label: 'Enterprise' }]
const STATUS_OPTIONS = [{ value: 'ACTIVE', label: 'Active' }, { value: 'TRIAL', label: 'Trial' }, { value: 'SUSPENDED', label: 'Suspended' }]

function todayString() {
  return new Date().toISOString().slice(0, 10)
}

// ─── Create Client Modal ──────────────────────────────────────────────────────

function CreateClientModal({ onClose }: { onClose: () => void }) {
  const { mutate, isPending } = useCreateClient()
  const [form, setForm] = useState<CreateClientFormData>({
    businessName: '', ownerName: '', email: '', password: '',
    whatsappPhoneId: '', whatsappPhoneNumber: '', whatsappAccessToken: '',
    plan: 'BASIC', deliveryCharge: 0,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof CreateClientFormData, string>>>({})

  const validate = () => {
    const e: typeof errors = {}
    if (!form.businessName.trim())         e.businessName         = 'Required'
    if (!form.ownerName.trim())            e.ownerName            = 'Required'
    if (!form.email.trim())                e.email                = 'Required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email'
    if (!form.password.trim())             e.password             = 'Required'
    if (!form.whatsappPhoneId.trim())      e.whatsappPhoneId      = 'Required'
    if (!form.whatsappPhoneNumber.trim())  e.whatsappPhoneNumber  = 'Required'
    if (!form.whatsappAccessToken.trim())  e.whatsappAccessToken  = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const set = (key: keyof CreateClientFormData) => (v: string | number) => {
    setForm(p => ({ ...p, [key]: v }))
    setErrors(p => ({ ...p, [key]: undefined }))
  }

  return (
    <form onSubmit={e => { e.preventDefault(); if (validate()) mutate(form, { onSuccess: onClose }) }} className="space-y-4">
      <div className="rounded-xl bg-brand-50 border border-brand-100 p-3 text-xs text-brand-700">
        A welcome email with login credentials will be sent to the client.
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Business Name" required value={form.businessName} error={errors.businessName} onChange={e => set('businessName')(e.target.value)} placeholder="Burger Palace" />
        <Input label="Owner Name"    required value={form.ownerName}    error={errors.ownerName}    onChange={e => set('ownerName')(e.target.value)}    placeholder="Raj Kumar" />
        <Input label="Email"   required type="email"    value={form.email}    error={errors.email}    onChange={e => set('email')(e.target.value)}    placeholder="raj@business.com" />
        <Input label="Password" required type="password" value={form.password} error={errors.password} onChange={e => set('password')(e.target.value)} placeholder="Temporary password" />
        <Input label="WhatsApp Phone ID"     required value={form.whatsappPhoneId}     error={errors.whatsappPhoneId}     onChange={e => set('whatsappPhoneId')(e.target.value)}     placeholder="Phone Number ID from Meta" />
        <Input label="WhatsApp Number"       required value={form.whatsappPhoneNumber}  error={errors.whatsappPhoneNumber}  onChange={e => set('whatsappPhoneNumber')(e.target.value)}  placeholder="+91 9876543210" />
        <div className="col-span-2">
          <Input label="WhatsApp Access Token" required type="password" value={form.whatsappAccessToken} error={errors.whatsappAccessToken} onChange={e => set('whatsappAccessToken')(e.target.value)} placeholder="EAAxxxxx…" />
        </div>
        <Select label="Plan" required value={form.plan} onChange={v => set('plan')(v)} options={PLAN_OPTIONS} />
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Delivery Charge (₹)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
            <input type="number" min="0" step="0.01" value={form.deliveryCharge}
              onChange={e => set('deliveryCharge')(parseFloat(e.target.value) || 0)}
              className="h-10 w-full rounded-lg border border-slate-200 pl-7 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isPending}>Onboard Client</Button>
      </div>
    </form>
  )
}

// ─── Record Payment Modal ─────────────────────────────────────────────────────

const EMPTY_PAYMENT: TenantPaymentRequest = {
  amount: 0,
  plan: 'PRO',
  planStatus: 'ACTIVE',
  validFrom: todayString(),
  validUntil: '',
  paymentMethod: '',
  referenceNumber: '',
  notes: '',
}

function RecordPaymentModal({ tenantId, onClose }: { tenantId: string; onClose: () => void }) {
  const { mutate, isPending } = useRecordPayment(tenantId)
  const [form, setForm] = useState<TenantPaymentRequest>(EMPTY_PAYMENT)

  const set = <K extends keyof TenantPaymentRequest>(key: K, val: TenantPaymentRequest[K]) =>
    setForm(p => ({ ...p, [key]: val }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.amount || !form.validFrom) return
    const payload: TenantPaymentRequest = {
      ...form,
      validUntil:      form.validUntil      || undefined,
      paymentMethod:   form.paymentMethod   || undefined,
      referenceNumber: form.referenceNumber || undefined,
      notes:           form.notes           || undefined,
    }
    mutate(payload, { onSuccess: onClose })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount (₹) *</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
            <input type="number" min="0" step="0.01" required value={form.amount || ''}
              onChange={e => set('amount', parseFloat(e.target.value) || 0)}
              className="h-10 w-full rounded-lg border border-slate-200 pl-7 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
        </div>
        <Select label="Plan *" value={form.plan} onChange={v => set('plan', v as Plan)} options={PLAN_OPTIONS} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Select label="Plan Status *" value={form.planStatus} onChange={v => set('planStatus', v as PlanStatus)} options={STATUS_OPTIONS} />
        <Input label="Payment Method" value={form.paymentMethod ?? ''} onChange={e => set('paymentMethod', e.target.value)} placeholder="UPI, Bank Transfer, Cash…" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Valid From *</label>
          <input type="date" required value={form.validFrom}
            onChange={e => set('validFrom', e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Valid Until</label>
          <input type="date" value={form.validUntil ?? ''}
            onChange={e => set('validUntil', e.target.value)}
            className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
      </div>

      <Input label="Reference Number" value={form.referenceNumber ?? ''} onChange={e => set('referenceNumber', e.target.value)} placeholder="UTR / Transaction ID" />

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
        <textarea value={form.notes ?? ''} onChange={e => set('notes', e.target.value)} rows={2}
          placeholder="Optional notes"
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isPending}><IndianRupee className="h-4 w-4" />Record Payment</Button>
      </div>
    </form>
  )
}

// ─── Delete Payment Confirm ───────────────────────────────────────────────────

function DeletePaymentModal({ tenantId, paymentId, onClose }: { tenantId: string; paymentId: string; onClose: () => void }) {
  const { mutate, isPending } = useDeletePayment(tenantId)
  return (
    <Modal open onClose={onClose} title="Delete Payment?" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">Remove this payment record? This action cannot be undone.</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={isPending}
            onClick={() => mutate(paymentId, { onSuccess: onClose })}>Delete</Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Payments Tab ─────────────────────────────────────────────────────────────

function PaymentsTab({ client }: { client: TenantResponse }) {
  const { data: payments, isLoading } = useTenantPayments(client.id)
  const [showRecord, setShowRecord]   = useState(false)
  const [deletePid,  setDeletePid]    = useState<string | null>(null)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Current plan: <Badge variant={planVariant(client.plan)}>{client.plan}</Badge>
        </p>
        <Button size="sm" onClick={() => setShowRecord(true)}>
          <Plus className="h-4 w-4" />Record Payment
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-12 rounded-lg bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : !payments?.length ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
            <Receipt className="h-6 w-6 text-slate-400" />
          </div>
          <div>
            <p className="font-medium text-slate-700">No payments recorded</p>
            <p className="text-sm text-slate-400 mt-0.5">Record the first payment to update this tenant's plan</p>
          </div>
          <Button size="sm" onClick={() => setShowRecord(true)}>
            <Plus className="h-4 w-4" />Record first payment
          </Button>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Date', 'Amount', 'Plan', 'Status', 'Valid Until', 'Method', 'Reference', 'Recorded By', ''].map(h => (
                  <th key={h} className="text-left px-3 py-2.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {payments.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/60">
                  <td className="px-3 py-3 text-xs text-slate-500 whitespace-nowrap">{formatDateShort(p.createdAt)}</td>
                  <td className="px-3 py-3 font-semibold text-slate-800 whitespace-nowrap">{formatCurrency(p.amount)}</td>
                  <td className="px-3 py-3"><Badge variant={planVariant(p.plan)}>{p.plan}</Badge></td>
                  <td className="px-3 py-3"><Badge variant={statusVariant(p.planStatus)} dot>{p.planStatus}</Badge></td>
                  <td className="px-3 py-3 text-xs text-slate-500 whitespace-nowrap">
                    {p.validUntil ? formatDateShort(p.validUntil) : '—'}
                  </td>
                  <td className="px-3 py-3 text-xs text-slate-500">{p.paymentMethod || '—'}</td>
                  <td className="px-3 py-3 font-mono text-xs text-slate-500">{p.referenceNumber || '—'}</td>
                  <td className="px-3 py-3 text-xs text-slate-400">{p.recordedBy || '—'}</td>
                  <td className="px-3 py-3">
                    <button onClick={() => setDeletePid(p.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-300 hover:bg-red-50 hover:text-red-500 transition-colors">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showRecord && (
        <Modal open onClose={() => setShowRecord(false)} title="Record Payment" size="lg">
          <RecordPaymentModal tenantId={client.id} onClose={() => setShowRecord(false)} />
        </Modal>
      )}

      {deletePid && (
        <DeletePaymentModal tenantId={client.id} paymentId={deletePid} onClose={() => setDeletePid(null)} />
      )}
    </div>
  )
}

// ─── Edit Client Modal (with tabs) ───────────────────────────────────────────

type EditTab = 'settings' | 'payments'

function EditClientModal({ client, onClose }: { client: TenantResponse; onClose: () => void }) {
  const { mutate, isPending } = useUpdateClient()
  const [activeTab,  setActiveTab]  = useState<EditTab>('settings')
  const [plan,       setPlan]       = useState<Plan>(client.plan)
  const [planStatus, setPlanStatus] = useState<PlanStatus>(client.planStatus)
  const [isActive,   setIsActive]   = useState(client.isActive)

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-xs font-bold text-white">
          {client.businessName.charAt(0)}
        </div>
        <div>
          <p className="font-semibold text-slate-900">{client.businessName}</p>
          <p className="text-xs text-slate-400">{client.whatsappPhoneNumber}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100">
        {([
          { key: 'settings', label: 'Settings', icon: <Pencil className="h-3.5 w-3.5" /> },
          { key: 'payments', label: 'Payments', icon: <CreditCard className="h-3.5 w-3.5" /> },
        ] as { key: EditTab; label: string; icon: React.ReactNode }[]).map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'text-brand-500 border-b-2 border-brand-500'
                : 'text-slate-500 hover:text-slate-700'
            }`}>
            {tab.icon}{tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'settings' ? (
        <div className="space-y-4">
          <Select label="Plan"        value={plan}       onChange={v => setPlan(v as Plan)}             options={PLAN_OPTIONS}   />
          <Select label="Plan Status" value={planStatus} onChange={v => setPlanStatus(v as PlanStatus)} options={STATUS_OPTIONS} />
          <Switch checked={isActive} onCheckedChange={setIsActive} label="Account Active" description="Disable to suspend the client" />
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button loading={isPending}
              onClick={() => mutate({ id: client.id, data: { plan, planStatus, isActive } }, { onSuccess: onClose })}>
              Save Changes
            </Button>
          </div>
        </div>
      ) : (
        <PaymentsTab client={client} />
      )}
    </div>
  )
}

// ─── Clients Page ─────────────────────────────────────────────────────────────

export function ClientsPage() {
  const { page, setPage }                          = useClientsPagination()
  const { data, isLoading }                        = useClients()
  const { mutate: toggleActive }                   = useUpdateClient()
  const { mutate: doDelete, isPending: deleting }  = useDeleteClient()

  const [showCreate,   setShowCreate]   = useState(false)
  const [editClient,   setEditClient]   = useState<TenantResponse | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<TenantResponse | null>(null)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Clients</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage all OhmaiCart tenants</p>
        </div>
        <Button onClick={() => setShowCreate(true)}><Plus className="h-4 w-4" />Onboard New Client</Button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? <TableSkeleton rows={8} cols={8} /> : !data?.content?.length ? (
          <EmptyState icon={<Building2 className="h-10 w-10" />} title="No clients yet"
            message="Onboard your first client to get started"
            action={{ label: 'Onboard Client', onClick: () => setShowCreate(true) }} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100">
                  <tr>
                    {['Business', 'Phone', 'Plan', 'Status', 'Active', 'Orders', 'Customers', 'Created', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.content.map(client => (
                    <tr key={client.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-xs font-bold text-white">
                            {client.businessName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{client.businessName}</p>
                            {client.ownerName && <p className="text-xs text-slate-400">{client.ownerName}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-500 font-mono">{client.whatsappPhoneNumber}</td>
                      <td className="px-4 py-4"><Badge variant={planVariant(client.plan)}>{client.plan}</Badge></td>
                      <td className="px-4 py-4"><Badge variant={statusVariant(client.planStatus)} dot>{client.planStatus}</Badge></td>
                      <td className="px-4 py-4">
                        <Switch checked={client.isActive}
                          onCheckedChange={v => toggleActive({ id: client.id, data: { isActive: v } })} />
                      </td>
                      <td className="px-4 py-4 font-semibold text-slate-700">{formatNumber(client.totalOrders)}</td>
                      <td className="px-4 py-4 font-semibold text-slate-700">{formatNumber(client.totalCustomers)}</td>
                      <td className="px-4 py-4 text-xs text-slate-400 whitespace-nowrap">{formatDate(client.createdAt)}</td>
                      <td className="px-4 py-4">
                        <div className="flex gap-1">
                          <button onClick={() => setEditClient(client)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => setDeleteTarget(client)}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 px-2">
              <Pagination page={data.number} totalPages={data.totalPages} totalElements={data.totalElements} size={data.size} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Onboard New Client" description="Create a new business account" size="xl">
        <CreateClientModal onClose={() => setShowCreate(false)} />
      </Modal>

      <Modal open={!!editClient} onClose={() => setEditClient(null)} title="Edit Client" size="md">
        {editClient && <EditClientModal client={editClient} onClose={() => setEditClient(null)} />}
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Client?" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Permanently delete <strong className="text-slate-800">{deleteTarget?.businessName}</strong>? All data will be removed.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" loading={deleting}
              onClick={() => deleteTarget && doDelete(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) })}>
              Delete Client
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
