import { useState } from 'react'
import { Plus, Building2, Pencil, Trash2, Globe, Mail, Phone as PhoneIcon, IndianRupee } from 'lucide-react'
import { useCompanies, useCreateCompany, useUpdateCompany, useDeleteCompany } from '@/presentation/hooks/client/useCompanies'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Modal } from '@/presentation/components/ui/Modal'
import { Pagination } from '@/presentation/components/ui/Pagination'
import { TableSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { formatNumber, formatDateShort } from '@/shared/lib/utils'
import type { CompanyResponse, CompanyRequest } from '@/shared/types'

const EMPTY_FORM: CompanyRequest = {
  name: '', industry: '', website: '', phone: '', email: '',
  address: '', gstNumber: '', annualRevenue: undefined, employeeCount: undefined, notes: '',
}

function CompanyFormModal({ initial, onClose }: { initial?: CompanyResponse; onClose: () => void }) {
  const { mutate: create, isPending: creating } = useCreateCompany()
  const { mutate: update, isPending: updating } = useUpdateCompany()
  const [form, setForm] = useState<CompanyRequest>(
    initial
      ? {
          name: initial.name, industry: initial.industry ?? '',
          website: initial.website ?? '', phone: initial.phone ?? '',
          email: initial.email ?? '', address: initial.address ?? '',
          gstNumber: initial.gstNumber ?? '', annualRevenue: initial.annualRevenue,
          employeeCount: initial.employeeCount, notes: initial.notes ?? '',
        }
      : EMPTY_FORM
  )

  const set = (key: keyof CompanyRequest) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [key]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    const payload: CompanyRequest = {
      ...form,
      industry: form.industry || undefined,
      website: form.website || undefined,
      phone: form.phone || undefined,
      email: form.email || undefined,
      address: form.address || undefined,
      gstNumber: form.gstNumber || undefined,
      notes: form.notes || undefined,
    }
    if (initial) {
      update({ id: initial.id, data: payload }, { onSuccess: onClose })
    } else {
      create(payload, { onSuccess: onClose })
    }
  }

  return (
    <Modal open onClose={onClose} title={initial ? 'Edit Company' : 'New Company'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Company Name" required value={form.name} onChange={set('name')} placeholder="Acme Corp" />

        <div className="grid grid-cols-2 gap-4">
          <Input label="Industry" value={form.industry ?? ''} onChange={set('industry')} placeholder="e.g. Technology" />
          <Input label="Website" value={form.website ?? ''} onChange={set('website')} placeholder="https://example.com" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input label="Phone" value={form.phone ?? ''} onChange={set('phone')} placeholder="+91 98765 43210" />
          <Input label="Email" type="email" value={form.email ?? ''} onChange={set('email')} placeholder="info@company.com" />
        </div>

        <Input label="Address" value={form.address ?? ''} onChange={set('address')} placeholder="Full address" />

        <div className="grid grid-cols-2 gap-4">
          <Input label="GST Number" value={form.gstNumber ?? ''} onChange={set('gstNumber')} placeholder="22AAAAA0000A1Z5" />
          <Input label="Employee Count" type="number" min={0}
            value={form.employeeCount ?? ''} placeholder="Optional"
            onChange={e => setForm(p => ({ ...p, employeeCount: e.target.value ? Number(e.target.value) : undefined }))} />
        </div>

        <Input label="Annual Revenue" type="number" min={0}
          value={form.annualRevenue ?? ''} placeholder="Amount in ₹"
          leftIcon={<IndianRupee className="h-4 w-4" />}
          onChange={e => setForm(p => ({ ...p, annualRevenue: e.target.value ? Number(e.target.value) : undefined }))} />

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Notes</label>
          <textarea value={form.notes ?? ''} onChange={set('notes')} rows={2}
            placeholder="Optional notes"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={creating || updating}>
            {initial ? 'Save Changes' : 'Create Company'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function DeleteCompanyModal({ company, onClose }: { company: CompanyResponse; onClose: () => void }) {
  const { mutate, isPending } = useDeleteCompany()
  return (
    <Modal open onClose={onClose} title="Delete Company" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">Delete <strong>{company.name}</strong>? This cannot be undone.</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={isPending}
            onClick={() => mutate(company.id, { onSuccess: onClose })}>Delete</Button>
        </div>
      </div>
    </Modal>
  )
}

export function CompaniesPage() {
  const [page, setPage] = useState(0)
  const [showCreate, setShowCreate] = useState(false)
  const [editCompany,   setEditCompany]   = useState<CompanyResponse | null>(null)
  const [deleteCompany, setDeleteCompany] = useState<CompanyResponse | null>(null)

  const { data, isLoading } = useCompanies({ page, size: 20 })

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Companies</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage your business accounts</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" />New Company
        </Button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? <TableSkeleton rows={8} cols={9} /> : !data?.content?.length ? (
          <EmptyState icon={<Building2 className="h-10 w-10" />} title="No companies found"
            message="Add your first company to manage business accounts"
            action={{ label: 'New Company', onClick: () => setShowCreate(true) }} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100">
                  <tr>
                    {['Company', 'Website', 'Email', 'Phone', 'GST', 'Employees', 'Revenue', 'Created', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.content.map(company => (
                    <tr key={company.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 shrink-0">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium text-slate-800">{company.name}</p>
                            {company.industry && (
                              <p className="text-xs text-slate-400">{company.industry}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {company.website ? (
                          <a href={company.website} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-brand-500 hover:underline">
                            <Globe className="h-3.5 w-3.5" />
                            <span className="truncate max-w-[100px]">{company.website.replace(/^https?:\/\//, '')}</span>
                          </a>
                        ) : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{company.email || '—'}</td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">{company.phone || '—'}</td>
                      <td className="px-4 py-3.5">
                        {company.gstNumber ? (
                          <span className="text-xs font-mono text-slate-500">{company.gstNumber}</span>
                        ) : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {company.employeeCount != null ? formatNumber(company.employeeCount) : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {company.annualRevenue != null ? `₹${formatNumber(company.annualRevenue)}` : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {formatDateShort(company.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setEditCompany(company)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => setDeleteCompany(company)}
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

      {showCreate    && <CompanyFormModal onClose={() => setShowCreate(false)} />}
      {editCompany   && <CompanyFormModal initial={editCompany} onClose={() => setEditCompany(null)} />}
      {deleteCompany && <DeleteCompanyModal company={deleteCompany} onClose={() => setDeleteCompany(null)} />}
    </div>
  )
}
