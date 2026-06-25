import { useState } from 'react'
import { Plus, FileText, Download, Send, Pencil, Trash2, X as XIcon } from 'lucide-react'
import {
  useQuotations, useCreateQuotation, useUpdateQuotation, useUpdateQuotationStatus,
  useDownloadQuotationPdf, useSendQuotationByEmail, useDeleteQuotation,
} from '@/presentation/hooks/client/useQuotations'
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
import { formatCurrency, formatDateShort } from '@/shared/lib/utils'
import type { QuotationResponse, QuotationRequest, QuotationItemRequest, QuotationStatus } from '@/shared/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const statusVariant = (s: string): 'grey' | 'blue' | 'green' | 'red' | 'yellow' =>
  ({ DRAFT: 'grey', SENT: 'blue', ACCEPTED: 'green', REJECTED: 'red', EXPIRED: 'yellow' } as Record<string, 'grey' | 'blue' | 'green' | 'red' | 'yellow'>)[s] ?? 'grey'

const EMPTY_ITEM: QuotationItemRequest = {
  description: '', quantity: 1, unitPrice: 0, discountPercent: 0, taxPercent: 18, sortOrder: 0,
}

// ─── Line Item Calculations ───────────────────────────────────────────────────

function calcLineTotal(item: QuotationItemRequest): number {
  return item.quantity * item.unitPrice * (1 - (item.discountPercent ?? 0) / 100) * (1 + (item.taxPercent ?? 0) / 100)
}

function calcTotals(items: QuotationItemRequest[]) {
  const subtotal = items.reduce((acc, it) => acc + it.quantity * it.unitPrice, 0)
  const discount = items.reduce((acc, it) => acc + it.quantity * it.unitPrice * ((it.discountPercent ?? 0) / 100), 0)
  const tax      = items.reduce((acc, it) => {
    const afterDiscount = it.quantity * it.unitPrice * (1 - (it.discountPercent ?? 0) / 100)
    return acc + afterDiscount * ((it.taxPercent ?? 0) / 100)
  }, 0)
  return { subtotal, discount, tax, total: subtotal - discount + tax }
}

// ─── Quotation Form Modal ─────────────────────────────────────────────────────

function QuotationFormModal({ initial, onClose }: { initial?: QuotationResponse; onClose: () => void }) {
  const { mutate: create, isPending: creating } = useCreateQuotation()
  const { mutate: update, isPending: updating } = useUpdateQuotation()

  const [title, setTitle]       = useState(initial?.title ?? '')
  const [dealId, setDealId]     = useState(initial?.dealId ?? '')
  const [customerId, setCustomerId] = useState(initial?.customerId ?? '')
  const [leadId, setLeadId]     = useState(initial?.leadId ?? '')
  const [customerName, setCustomerName] = useState('')
  const [leadName, setLeadName]         = useState('')
  const [dealName, setDealName]         = useState('')
  const [customerQuery, setCustomerQuery] = useState('')
  const [leadQuery, setLeadQuery]         = useState('')
  const [dealQuery, setDealQuery]         = useState('')
  const { data: customerResults, isLoading: customerLoading } = useCustomerSearch(customerQuery)
  const { data: leadResults,     isLoading: leadLoading }     = useLeadSearch(leadQuery)
  const { data: dealResults,     isLoading: dealLoading }     = useDealSearch(dealQuery)
  const [currency, setCurrency] = useState(initial?.currency ?? 'INR')
  const [validUntil, setValidUntil] = useState(initial?.validUntil?.slice(0, 10) ?? '')
  const [notes, setNotes]       = useState(initial?.notes ?? '')
  const [terms, setTerms]       = useState(initial?.terms ?? '')
  const [items, setItems]       = useState<QuotationItemRequest[]>(
    initial?.items?.length
      ? initial.items.map(i => ({
          description: i.description,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
          discountPercent: i.discountPercent,
          taxPercent: i.taxPercent,
          sortOrder: i.sortOrder,
        }))
      : [{ ...EMPTY_ITEM }]
  )

  const setItem = (idx: number, key: keyof QuotationItemRequest, value: string | number) =>
    setItems(prev => prev.map((it, i) => i === idx ? { ...it, [key]: value } : it))

  const addItem = () => setItems(prev => [...prev, { ...EMPTY_ITEM, sortOrder: prev.length }])
  const removeItem = (idx: number) => setItems(prev => prev.filter((_, i) => i !== idx))

  const totals = calcTotals(items)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const payload: QuotationRequest = {
      title,
      dealId: dealId || undefined,
      customerId: customerId || undefined,
      leadId: leadId || undefined,
      currency: currency || 'INR',
      validUntil: validUntil || undefined,
      notes: notes || undefined,
      terms: terms || undefined,
      items,
    }
    if (initial) {
      update({ id: initial.id, data: payload }, { onSuccess: onClose })
    } else {
      create(payload, { onSuccess: onClose })
    }
  }

  return (
    <Modal open onClose={onClose} title={initial ? 'Edit Quotation' : 'New Quotation'} size="xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Title *" value={title} onChange={e => setTitle(e.target.value)} placeholder="Quotation title" />

        <div className="grid grid-cols-3 gap-3">
          <SearchableSelect
            label="Deal ID"
            placeholder="Search deals…"
            value={dealId}
            displayValue={dealName}
            onSelect={(id, item) => { setDealId(id); setDealName(item.title) }}
            onClear={() => { setDealId(''); setDealName('') }}
            onQueryChange={setDealQuery}
            items={dealResults}
            isLoading={dealLoading}
            renderItem={item => ({ primary: item.title, secondary: item.stage })}
          />
          <SearchableSelect
            label="Customer ID"
            placeholder="Search customers…"
            value={customerId}
            displayValue={customerName}
            onSelect={(id, item) => { setCustomerId(id); setCustomerName(item.name || item.waId) }}
            onClear={() => { setCustomerId(''); setCustomerName('') }}
            onQueryChange={setCustomerQuery}
            items={customerResults}
            isLoading={customerLoading}
            renderItem={item => ({ primary: item.name || item.waId, secondary: item.phone })}
          />
          <SearchableSelect
            label="Lead ID"
            placeholder="Search leads…"
            value={leadId}
            displayValue={leadName}
            onSelect={(id, item) => { setLeadId(id); setLeadName(item.name) }}
            onClear={() => { setLeadId(''); setLeadName('') }}
            onQueryChange={setLeadQuery}
            items={leadResults}
            isLoading={leadLoading}
            renderItem={item => ({ primary: item.name, secondary: item.phone ?? item.email })}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Input label="Currency" value={currency} onChange={e => setCurrency(e.target.value)} placeholder="INR" />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Valid Until</label>
            <input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
          <Input label="Notes" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Terms</label>
          <textarea value={terms} onChange={e => setTerms(e.target.value)} rows={2}
            placeholder="Payment terms, conditions…"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
        </div>

        {/* Line items */}
        <div>
          <p className="text-sm font-semibold text-slate-700 mb-2">Line Items</p>
          <div className="border border-slate-100 rounded-xl overflow-hidden">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['Description', 'Qty', 'Unit Price', 'Disc%', 'Tax%', 'Line Total', ''].map(h => (
                    <th key={h} className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="px-2 py-2">
                      <input type="text" value={item.description}
                        onChange={e => setItem(idx, 'description', e.target.value)}
                        placeholder="Item description"
                        className="w-full min-w-[140px] rounded-lg border border-slate-200 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500" />
                    </td>
                    <td className="px-2 py-2">
                      <input type="number" min={1} value={item.quantity}
                        onChange={e => setItem(idx, 'quantity', Number(e.target.value))}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500" />
                    </td>
                    <td className="px-2 py-2">
                      <input type="number" min={0} step="0.01" value={item.unitPrice}
                        onChange={e => setItem(idx, 'unitPrice', Number(e.target.value))}
                        className="w-24 rounded-lg border border-slate-200 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500" />
                    </td>
                    <td className="px-2 py-2">
                      <input type="number" min={0} max={100} value={item.discountPercent ?? 0}
                        onChange={e => setItem(idx, 'discountPercent', Number(e.target.value))}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500" />
                    </td>
                    <td className="px-2 py-2">
                      <input type="number" min={0} max={100} value={item.taxPercent ?? 18}
                        onChange={e => setItem(idx, 'taxPercent', Number(e.target.value))}
                        className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500" />
                    </td>
                    <td className="px-3 py-2 text-slate-700 font-medium whitespace-nowrap">
                      {formatCurrency(calcLineTotal(item))}
                    </td>
                    <td className="px-2 py-2">
                      {items.length > 1 && (
                        <button type="button" onClick={() => removeItem(idx)}
                          className="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                          <XIcon className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button type="button" onClick={addItem}
            className="mt-2 flex items-center gap-1.5 text-xs text-brand-500 hover:text-brand-600 font-medium transition-colors">
            <Plus className="h-3.5 w-3.5" />Add Item
          </button>
        </div>

        {/* Totals summary */}
        <div className="rounded-xl bg-slate-50 p-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span><span>{formatCurrency(totals.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Discount</span><span>−{formatCurrency(totals.discount)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Tax</span><span>+{formatCurrency(totals.tax)}</span>
          </div>
          <div className="flex justify-between font-semibold text-slate-900 border-t border-slate-200 pt-1.5">
            <span>Total</span><span>{formatCurrency(totals.total)}</span>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={creating || updating}>
            {initial ? 'Save Changes' : 'Create Quotation'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// ─── Quotation Detail Modal ───────────────────────────────────────────────────

function QuotationDetailModal({ quotation, onClose }: { quotation: QuotationResponse; onClose: () => void }) {
  const { mutate: downloadPdf, isPending: downloading } = useDownloadQuotationPdf()
  const { mutate: sendEmail,   isPending: sending }     = useSendQuotationByEmail()
  const { mutate: updateStatus, isPending: updatingStatus } = useUpdateQuotationStatus()

  const [sendEmailInput, setSendEmailInput] = useState('')

  return (
    <Modal open onClose={onClose} title={`Quotation ${quotation.quoteNumber}`} size="xl">
      <div className="space-y-5">
        {/* Header info */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <p className="text-lg font-semibold text-slate-900">{quotation.title}</p>
            <Badge variant={statusVariant(quotation.status)}>{quotation.status}</Badge>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div>
              <span className="text-slate-400 text-xs">Currency</span>
              <p className="font-medium text-slate-700">{quotation.currency}</p>
            </div>
            {quotation.validUntil && (
              <div>
                <span className="text-slate-400 text-xs">Valid Until</span>
                <p className="font-medium text-slate-700">{formatDateShort(quotation.validUntil)}</p>
              </div>
            )}
            <div>
              <span className="text-slate-400 text-xs">Created</span>
              <p className="font-medium text-slate-700">{formatDateShort(quotation.createdAt)}</p>
            </div>
            {quotation.notes && (
              <div className="col-span-2 sm:col-span-3">
                <span className="text-slate-400 text-xs">Notes</span>
                <p className="text-slate-700">{quotation.notes}</p>
              </div>
            )}
            {quotation.terms && (
              <div className="col-span-2 sm:col-span-3">
                <span className="text-slate-400 text-xs">Terms</span>
                <p className="text-slate-700">{quotation.terms}</p>
              </div>
            )}
          </div>
        </div>

        {/* Line items table */}
        <div className="border border-slate-100 rounded-xl overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Description', 'Qty', 'Unit Price', 'Disc%', 'Tax%', 'Line Total'].map(h => (
                  <th key={h} className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {quotation.items.map(item => (
                <tr key={item.id}>
                  <td className="px-3 py-2.5 text-slate-700">{item.description}</td>
                  <td className="px-3 py-2.5 text-slate-500">{item.quantity}</td>
                  <td className="px-3 py-2.5 text-slate-500">{formatCurrency(item.unitPrice)}</td>
                  <td className="px-3 py-2.5 text-slate-500">{item.discountPercent}%</td>
                  <td className="px-3 py-2.5 text-slate-500">{item.taxPercent}%</td>
                  <td className="px-3 py-2.5 text-slate-700 font-medium">{formatCurrency(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="rounded-xl bg-slate-50 p-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-500">
            <span>Subtotal</span><span>{formatCurrency(quotation.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Discount</span><span>−{formatCurrency(quotation.discountAmount)}</span>
          </div>
          <div className="flex justify-between text-slate-500">
            <span>Tax</span><span>+{formatCurrency(quotation.taxAmount)}</span>
          </div>
          <div className="flex justify-between font-semibold text-slate-900 border-t border-slate-200 pt-1.5">
            <span>Total</span><span>{formatCurrency(quotation.total)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="border-t border-slate-100 pt-4 space-y-4">
          {/* Download PDF */}
          <Button variant="outline" size="sm" loading={downloading}
            onClick={() => downloadPdf({ id: quotation.id, quoteNumber: quotation.quoteNumber })}>
            <Download className="h-4 w-4" />Download PDF
          </Button>

          {/* Send by email */}
          <div className="flex items-center gap-2">
            <input
              type="email"
              value={sendEmailInput}
              onChange={e => setSendEmailInput(e.target.value)}
              placeholder="Send to email…"
              className="h-9 flex-1 rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
            <Button size="sm" variant="secondary" loading={sending}
              disabled={!sendEmailInput.trim()}
              onClick={() => sendEmail({ id: quotation.id, email: sendEmailInput }, { onSuccess: () => setSendEmailInput('') })}>
              <Send className="h-3.5 w-3.5" />Send
            </Button>
          </div>

          {/* Status actions for SENT quotation */}
          {quotation.status === 'SENT' && (
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary"
                loading={updatingStatus}
                onClick={() => updateStatus({ id: quotation.id, status: 'ACCEPTED' })}>
                Accept
              </Button>
              <Button size="sm" variant="danger"
                loading={updatingStatus}
                onClick={() => updateStatus({ id: quotation.id, status: 'REJECTED' })}>
                Reject
              </Button>
              <Button size="sm" variant="secondary"
                loading={updatingStatus}
                onClick={() => updateStatus({ id: quotation.id, status: 'EXPIRED' })}>
                Mark Expired
              </Button>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-3">
          <Button variant="secondary" onClick={onClose}>Close</Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Delete Confirm ───────────────────────────────────────────────────────────

function DeleteQuotationModal({ quotation, onClose }: { quotation: QuotationResponse; onClose: () => void }) {
  const { mutate, isPending } = useDeleteQuotation()
  return (
    <Modal open onClose={onClose} title="Delete Quotation" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Delete quotation <strong>{quotation.quoteNumber}</strong>? This cannot be undone.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={isPending}
            onClick={() => mutate(quotation.id, { onSuccess: onClose })}>Delete</Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Inline Send Email Row Action ─────────────────────────────────────────────

function InlineSendEmail({ quotation }: { quotation: QuotationResponse }) {
  const { mutate: sendEmail, isPending } = useSendQuotationByEmail()
  const [show, setShow]   = useState(false)
  const [email, setEmail] = useState('')

  if (!show) {
    return (
      <button onClick={e => { e.stopPropagation(); setShow(true) }}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-brand-50 hover:text-brand-500 transition-colors"
        title="Send email">
        <Send className="h-3.5 w-3.5" />
      </button>
    )
  }

  return (
    <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
      <input type="email" value={email} onChange={e => setEmail(e.target.value)}
        placeholder="Email" autoFocus
        className="h-7 w-36 rounded-lg border border-slate-200 px-2 text-xs focus:outline-none focus:ring-1 focus:ring-brand-500" />
      <button disabled={!email.trim() || isPending}
        onClick={() => sendEmail({ id: quotation.id, email }, { onSuccess: () => { setEmail(''); setShow(false) } })}
        className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-500 text-white hover:bg-brand-600 disabled:opacity-50 transition-colors">
        <Send className="h-3 w-3" />
      </button>
      <button onClick={() => setShow(false)}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
        <XIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

// ─── Quotations Page ──────────────────────────────────────────────────────────

export function QuotationsPage() {
  const [page, setPage]                             = useState(0)
  const [showCreate, setShowCreate]                 = useState(false)
  const [editQuotation, setEditQuotation]           = useState<QuotationResponse | null>(null)
  const [detailQuotation, setDetailQuotation]       = useState<QuotationResponse | null>(null)
  const [deleteQuotation, setDeleteQuotation]       = useState<QuotationResponse | null>(null)

  const { data, isLoading } = useQuotations({ page, size: 20 })
  const { mutate: downloadPdf, isPending: downloadingId } = useDownloadQuotationPdf()

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Quotations</h1>
          <p className="text-sm text-slate-400 mt-0.5">Proposals and price quotes</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" />New Quotation
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? <TableSkeleton rows={8} cols={7} /> : !data?.content?.length ? (
          <EmptyState icon={<FileText className="h-10 w-10" />} title="No quotations found"
            message="Create a quotation to share proposals with your customers"
            action={{ label: 'New Quotation', onClick: () => setShowCreate(true) }} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100">
                  <tr>
                    {['#', 'Title', 'Status', 'Total', 'Valid Until', 'Created', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.content.map(q => (
                    <tr key={q.id}
                      onClick={() => setDetailQuotation(q)}
                      className="hover:bg-slate-50/60 transition-colors cursor-pointer">
                      <td className="px-4 py-3.5 text-xs font-mono text-slate-500 whitespace-nowrap">{q.quoteNumber}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">{q.title}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={statusVariant(q.status)}>{q.status}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 font-medium whitespace-nowrap">
                        {formatCurrency(q.total)} <span className="text-xs text-slate-400 font-normal">{q.currency}</span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {q.validUntil ? formatDateShort(q.validUntil) : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {formatDateShort(q.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
                          <button
                            onClick={() => downloadPdf({ id: q.id, quoteNumber: q.quoteNumber })}
                            title="Download PDF"
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <InlineSendEmail quotation={q} />
                          {q.status === 'DRAFT' && (
                            <button onClick={() => setEditQuotation(q)}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button onClick={() => setDeleteQuotation(q)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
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
              <Pagination page={data.number} totalPages={data.totalPages}
                totalElements={data.totalElements} size={data.size} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      {showCreate      && <QuotationFormModal onClose={() => setShowCreate(false)} />}
      {editQuotation   && <QuotationFormModal initial={editQuotation} onClose={() => setEditQuotation(null)} />}
      {detailQuotation && <QuotationDetailModal quotation={detailQuotation} onClose={() => setDetailQuotation(null)} />}
      {deleteQuotation && <DeleteQuotationModal quotation={deleteQuotation} onClose={() => setDeleteQuotation(null)} />}
    </div>
  )
}
