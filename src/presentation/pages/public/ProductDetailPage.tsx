import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { useQuery, useMutation } from '@tanstack/react-query'
import { MessageCircle, Package, Tag, CheckCircle2, AlertCircle, Loader2, Send } from 'lucide-react'
import { publicService } from '@/infrastructure/http/public/publicService'
import { formatCurrency } from '@/shared/lib/utils'
import { Input } from '@/presentation/components/ui/Input'
import { Button } from '@/presentation/components/ui/Button'
import { Badge } from '@/presentation/components/ui/Badge'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isOutOfStock(isAvailable: boolean, stockQuantity: number) {
  return !isAvailable || stockQuantity === 0
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function PageSkeleton() {
  return (
    <div className="animate-pulse space-y-4 p-5">
      <div className="h-64 bg-slate-100 rounded-2xl" />
      <div className="h-6 bg-slate-100 rounded-lg w-3/4" />
      <div className="h-5 bg-slate-100 rounded-lg w-1/3" />
      <div className="h-4 bg-slate-100 rounded-lg w-full" />
      <div className="h-4 bg-slate-100 rounded-lg w-5/6" />
    </div>
  )
}

// ─── Enquiry Form ─────────────────────────────────────────────────────────────

function EnquiryForm({ tenantId, productId }: { tenantId: string; productId: string }) {
  const [name,    setName]    = useState('')
  const [phone,   setPhone]   = useState('')
  const [message, setMessage] = useState('')
  const [phoneErr, setPhoneErr] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [apiError,  setApiError]  = useState('')

  const { mutate, isPending } = useMutation({
    mutationFn: () =>
      publicService.submitEnquiry(tenantId, {
        phone,
        productId,
        name:    name    || undefined,
        message: message || undefined,
        source:  'PRODUCT_LINK',
      }),
    onSuccess: () => setSubmitted(true),
    onError:   () => setApiError('Something went wrong. Please try again.'),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setApiError('')
    if (!phone.trim()) { setPhoneErr('Phone number is required'); return }
    setPhoneErr('')
    mutate()
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
          <CheckCircle2 className="h-7 w-7 text-green-500" />
        </div>
        <p className="text-base font-semibold text-slate-900">Thank you!</p>
        <p className="text-sm text-slate-500">We will contact you soon.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Name"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Your name"
        autoComplete="name"
      />
      <Input
        label="Phone"
        required
        value={phone}
        onChange={e => { setPhone(e.target.value); setPhoneErr('') }}
        placeholder="+91 9876543210"
        type="tel"
        autoComplete="tel"
        error={phoneErr}
      />
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Message</label>
        <textarea
          value={message}
          rows={3}
          onChange={e => setMessage(e.target.value)}
          placeholder="Ask about this product..."
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none"
        />
      </div>
      {apiError && (
        <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-100 px-3 py-2.5">
          <AlertCircle className="h-4 w-4 text-red-500 shrink-0" />
          <p className="text-xs text-red-600">{apiError}</p>
        </div>
      )}
      <Button type="submit" className="w-full" size="lg" loading={isPending}>
        <Send className="h-4 w-4" />
        Send Enquiry
      </Button>
    </form>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function ProductDetailPage() {
  const { tenantId = '', productId = '' } = useParams<{ tenantId: string; productId: string }>()
  const [showForm, setShowForm] = useState(false)

  const { data: product, isLoading, isError, error } = useQuery({
    queryKey: ['public-product', tenantId, productId],
    queryFn: () => publicService.getProduct(tenantId, productId),
    retry: false,
    enabled: !!tenantId && !!productId,
  })

  const is404 = isError && (error as { response?: { status: number } })?.response?.status === 404
  const outOfStock = product ? isOutOfStock(product.isAvailable, product.stockQuantity) : false

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <header className="sticky top-0 z-10 flex h-14 items-center gap-2 bg-white border-b border-slate-100 px-4 shadow-sm">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
          <MessageCircle className="h-4 w-4 text-white" />
        </div>
        <span className="text-sm font-bold text-slate-900">OhmaiCart</span>
      </header>

      <main className="mx-auto max-w-lg px-4 py-6 pb-20">

        {/* Loading */}
        {isLoading && <PageSkeleton />}

        {/* Not found */}
        {(isError) && (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <Package className="h-8 w-8 text-slate-400" />
            </div>
            <p className="text-base font-semibold text-slate-700">
              {is404 ? 'Product not available' : 'Failed to load product'}
            </p>
            <p className="text-sm text-slate-400">
              {is404 ? 'This product may have been removed or the link is incorrect.' : 'Please try again later.'}
            </p>
          </div>
        )}

        {/* Product detail */}
        {product && (
          <div className="space-y-5">

            {/* Image */}
            <div className="overflow-hidden rounded-2xl bg-white border border-slate-100 shadow-sm aspect-square">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center bg-slate-50">
                  <Package className="h-20 w-20 text-slate-200" />
                </div>
              )}
            </div>

            {/* Details card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">

              {/* Category + stock */}
              <div className="flex items-center gap-2 flex-wrap">
                {product.category && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700 ring-1 ring-brand-200">
                    <Tag className="h-3 w-3" />{product.category}
                  </span>
                )}
                {outOfStock
                  ? <Badge variant="red" dot>Out of Stock</Badge>
                  : <Badge variant="green" dot>Available</Badge>
                }
              </div>

              {/* Name + price */}
              <div>
                <h1 className="text-xl font-bold text-slate-900 leading-snug">{product.name}</h1>
                <p className="text-2xl font-extrabold text-brand-500 mt-1">{formatCurrency(product.price)}</p>
              </div>

              {/* Description */}
              {product.description && (
                <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
              )}

              {/* Enquire button */}
              {!showForm && (
                <Button
                  className="w-full"
                  size="lg"
                  disabled={outOfStock}
                  onClick={() => setShowForm(true)}
                >
                  <MessageCircle className="h-4 w-4" />
                  {outOfStock ? 'Out of Stock' : 'Enquire Now'}
                </Button>
              )}
            </div>

            {/* Enquiry form */}
            {showForm && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Send an Enquiry</h2>
                  <p className="text-xs text-slate-400 mt-0.5">We'll get back to you on WhatsApp</p>
                </div>
                <EnquiryForm tenantId={tenantId} productId={productId} />
              </div>
            )}

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-slate-100 bg-white px-4 py-2.5 text-center">
        <p className="text-xs text-slate-400">
          Powered by{' '}
          <span className="font-semibold text-brand-500">OhmaiCart</span>
        </p>
      </footer>
    </div>
  )
}
