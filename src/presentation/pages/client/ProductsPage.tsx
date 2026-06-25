import { useState } from 'react'
import { Plus, Package, Pencil, Trash2, ImagePlus, Upload, Copy, Check } from 'lucide-react'
import {
  useProducts, useProductFilters,
  useCreateProduct, useUpdateProduct, useDeleteProduct, useToggleProduct,
} from '@/presentation/hooks/client/useProducts'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Modal } from '@/presentation/components/ui/Modal'
import { Select } from '@/presentation/components/ui/Select'
import { Switch } from '@/presentation/components/ui/Switch'
import { GridSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { Pagination } from '@/presentation/components/ui/Pagination'
import { formatCurrency } from '@/shared/lib/utils'
import type { ProductResponse, ProductFormData } from '@/shared/types'

function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false)
  const handle = (e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <button onClick={handle}
      title={copied ? 'Copied!' : 'Copy product link'}
      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
        copied
          ? 'bg-green-50 text-green-500'
          : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
      }`}>
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  )
}

const CATEGORY_OPTIONS = [
  { value: 'ALL', label: 'All Categories' },
  ...['Food','Beverages','Electronics','Clothing','Home','Beauty','Other'].map(c => ({ value: c, label: c })),
]

function ProductForm({ initial, onSuccess, onClose }: {
  initial?: ProductResponse; onSuccess: () => void; onClose: () => void
}) {
  const { mutate: create, isPending: creating } = useCreateProduct()
  const { mutate: update, isPending: updating } = useUpdateProduct()

  const [form, setForm] = useState<ProductFormData>({
    name:            initial?.name            ?? '',
    description:     initial?.description     ?? '',
    price:           initial?.price           ?? 0,
    category:        initial?.category        ?? '',
    productCode:     initial?.productCode     ?? '',
    stockQuantity:   initial?.stockQuantity   ?? 0,
    isAvailable:     initial?.isAvailable     ?? true,
    sku:             initial?.sku             ?? '',
    unit:            initial?.unit            ?? '',
    taxPercent:      initial?.taxPercent      ?? undefined,
    discountPercent: initial?.discountPercent ?? undefined,
  })
  const [unlimited, setUnlimited]   = useState((initial?.stockQuantity ?? 0) === -1)
  const [imageFile, setImageFile]   = useState<File | undefined>()
  const [imagePreview, setPreview]  = useState<string | null>(initial?.imageUrl ?? null)
  const [errors, setErrors]         = useState<Partial<Record<keyof ProductFormData, string>>>({})

  const isPending = creating || updating

  const validate = () => {
    const e: typeof errors = {}
    if (!form.name.trim())       e.name  = 'Name is required'
    if (!form.price || form.price <= 0) e.price = 'Price must be greater than 0'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    const payload = { ...form, stockQuantity: unlimited ? -1 : form.stockQuantity }
    if (initial) {
      update({ id: initial.id, data: payload, imageFile }, { onSuccess })
    } else {
      create({ data: payload, imageFile }, { onSuccess })
    }
  }

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImageFile(file)
    setPreview(URL.createObjectURL(file))
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 rounded-xl border-2 border-dashed border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center">
          {imagePreview
            ? <img src={imagePreview} alt="preview" className="h-full w-full object-cover" />
            : <ImagePlus className="h-7 w-7 text-slate-300" />}
        </div>
        <div>
          <label className="cursor-pointer">
            <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
            <span className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              <Upload className="h-3.5 w-3.5" />Upload Image
            </span>
          </label>
          <p className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2">
          <Input label="Product Name" required value={form.name} error={errors.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Classic Burger" />
        </div>
        <Input label="Price (₹)" required type="number" min="0.01" step="0.01"
          value={form.price || ''} error={errors.price} placeholder="0.00"
          onChange={e => setForm(p => ({ ...p, price: parseFloat(e.target.value) || 0 }))} />
        <Input label="Category" value={form.category ?? ''}
          onChange={e => setForm(p => ({ ...p, category: e.target.value }))} placeholder="e.g. Food" />
        <div className="col-span-2">
          <Input label="Product Code" value={form.productCode ?? ''}
            onChange={e => setForm(p => ({ ...p, productCode: e.target.value }))}
            placeholder="Auto-generated if blank" hint="Used in QR code deep links" />
        </div>
        <Input label="SKU" value={form.sku ?? ''}
          onChange={e => setForm(p => ({ ...p, sku: e.target.value }))}
          placeholder="Stock Keeping Unit" />
        <Input label="Unit" value={form.unit ?? ''}
          onChange={e => setForm(p => ({ ...p, unit: e.target.value }))}
          placeholder="pcs, kg, litre…" />
        <Input label="Tax %" type="number" min="0" max="100" value={form.taxPercent ?? ''}
          onChange={e => setForm(p => ({ ...p, taxPercent: e.target.value ? parseFloat(e.target.value) : undefined }))}
          placeholder="18" />
        <Input label="Discount %" type="number" min="0" max="100" value={form.discountPercent ?? ''}
          onChange={e => setForm(p => ({ ...p, discountPercent: e.target.value ? parseFloat(e.target.value) : undefined }))}
          placeholder="0" />
        <div className="col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
          <textarea value={form.description ?? ''} rows={3} placeholder="Short product description…"
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none" />
        </div>
      </div>

      <div className="space-y-3">
        <Switch checked={unlimited}
          onCheckedChange={v => { setUnlimited(v); setForm(p => ({ ...p, stockQuantity: v ? -1 : 0 })) }}
          label="Unlimited stock" description="No inventory tracking" />
        {!unlimited && (
          <Input label="Stock Quantity" type="number" min="0"
            value={form.stockQuantity >= 0 ? form.stockQuantity : 0}
            onChange={e => setForm(p => ({ ...p, stockQuantity: parseInt(e.target.value) || 0 }))} />
        )}
        <Switch checked={form.isAvailable}
          onCheckedChange={v => setForm(p => ({ ...p, isAvailable: v }))}
          label="Available for sale" description="Customers can order this product" />
      </div>

      <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={isPending}>{initial ? 'Save Changes' : 'Create Product'}</Button>
      </div>
    </form>
  )
}

export function ProductsPage() {
  const { filters, setCategory, setPage } = useProductFilters()
  const { data, isLoading }               = useProducts()
  const { mutate: doToggle }              = useToggleProduct()
  const { mutate: doDelete, isPending: deleting } = useDeleteProduct()

  const [showForm,     setShowForm]     = useState(false)
  const [editProduct,  setEditProduct]  = useState<ProductResponse | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ProductResponse | null>(null)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Products</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage your product catalog</p>
        </div>
        <Button onClick={() => setShowForm(true)}><Plus className="h-4 w-4" />Add Product</Button>
      </div>

      <div className="flex items-center gap-3">
        <div className="w-48">
          <Select value={filters.category} onChange={setCategory} options={CATEGORY_OPTIONS} placeholder="All Categories" />
        </div>
      </div>

      {isLoading ? <GridSkeleton count={6} /> : !data?.content?.length ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <EmptyState icon={<Package className="h-10 w-10" />} title="No products yet"
            message="Add your first product to start selling on WhatsApp"
            action={{ label: 'Add Product', onClick: () => setShowForm(true) }} />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.content.map(product => (
              <div key={product.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
                <div className="relative h-44 bg-slate-100">
                  {product.imageUrl
                    ? <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                    : <div className="h-full flex items-center justify-center"><Package className="h-12 w-12 text-slate-300" /></div>}
                  {product.category && (
                    <div className="absolute top-2 left-2"><Badge variant="blue">{product.category}</Badge></div>
                  )}
                  {!product.isAvailable && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <span className="text-white text-sm font-semibold bg-black/60 rounded-lg px-3 py-1">Unavailable</span>
                    </div>
                  )}
                </div>
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-semibold text-slate-900 truncate">{product.name}</h3>
                    {product.description && <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{product.description}</p>}
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-bold text-brand-500">{formatCurrency(product.price)}</p>
                    <p className="text-xs text-slate-500">
                      {product.stockQuantity === -1 ? '∞ Unlimited' : `${product.stockQuantity} in stock`}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                    <Switch checked={product.isAvailable} onCheckedChange={() => doToggle(product.id)}
                      label={product.isAvailable ? 'Available' : 'Hidden'} />
                    <div className="flex gap-1">
                      {product.productUrl && <CopyLinkButton url={product.productUrl} />}
                      <button onClick={() => setEditProduct(product)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setDeleteTarget(product)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm px-2">
            <Pagination page={data.number} totalPages={data.totalPages} totalElements={data.totalElements} size={data.size} onPageChange={setPage} />
          </div>
        </>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Add New Product" size="lg">
        <ProductForm onSuccess={() => setShowForm(false)} onClose={() => setShowForm(false)} />
      </Modal>

      <Modal open={!!editProduct} onClose={() => setEditProduct(null)} title="Edit Product" size="lg">
        {editProduct && <ProductForm initial={editProduct} onSuccess={() => setEditProduct(null)} onClose={() => setEditProduct(null)} />}
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Product?" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Delete <strong className="text-slate-800">{deleteTarget?.name}</strong>? This cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" loading={deleting} onClick={() => deleteTarget && doDelete(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) })}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
