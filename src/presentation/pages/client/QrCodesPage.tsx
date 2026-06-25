import { useState } from 'react'
import { Plus, QrCode, ArchiveIcon, Download } from 'lucide-react'
import {
  useQrCodes, useGenerateQrCode,
  useDownloadQrCode, useDownloadAllQrCodes,
} from '@/presentation/hooks/client/useQrCodes'
import { useProducts } from '@/presentation/hooks/client/useProducts'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Select } from '@/presentation/components/ui/Select'
import { Modal } from '@/presentation/components/ui/Modal'
import { GridSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { formatDate } from '@/shared/lib/utils'

export function QrCodesPage() {
  const [showGenerate, setShowGenerate]     = useState(false)
  const [selectedProductId, setProductId]   = useState('')

  const { data: qrCodes, isLoading }        = useQrCodes()
  const { data: productsData }              = useProducts()
  const { mutate: generate, isPending: generating } = useGenerateQrCode()
  const { mutate: download, isPending: downloading } = useDownloadQrCode()
  const { mutate: downloadAll, isPending: downloadingAll } = useDownloadAllQrCodes()

  const productOptions = productsData?.content?.map(p => ({
    value: p.id, label: `${p.name} (${p.productCode})`,
  })) ?? []

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">QR Codes</h1>
          <p className="text-sm text-slate-400 mt-0.5">Generate QR codes for products to enable WhatsApp ordering</p>
        </div>
        <div className="flex gap-2">
          {(qrCodes?.length ?? 0) > 0 && (
            <Button variant="outline" size="sm" loading={downloadingAll} onClick={() => downloadAll()}>
              <ArchiveIcon className="h-4 w-4" />Download All
            </Button>
          )}
          <Button onClick={() => setShowGenerate(true)}>
            <Plus className="h-4 w-4" />Generate QR
          </Button>
        </div>
      </div>

      {isLoading ? <GridSkeleton count={6} /> : !qrCodes?.length ? (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm">
          <EmptyState icon={<QrCode className="h-10 w-10" />} title="No QR codes yet"
            message="Generate a QR code for a product so customers can scan and order via WhatsApp"
            action={{ label: 'Generate QR Code', onClick: () => setShowGenerate(true) }} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {qrCodes.map(qr => (
            <div key={qr.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              <div className="flex items-center justify-center p-6 bg-slate-50 border-b border-slate-100">
                {qr.imageUrl
                  ? <img src={qr.imageUrl} alt={`QR for ${qr.productName}`} className="h-40 w-40 object-contain" />
                  : <div className="flex h-40 w-40 items-center justify-center rounded-xl bg-slate-200">
                      <QrCode className="h-16 w-16 text-slate-400" />
                    </div>}
              </div>
              <div className="p-4 space-y-3">
                <div>
                  <h3 className="font-semibold text-slate-900 truncate">{qr.productName}</h3>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">{qr.deepLink}</p>
                </div>
                <div className="flex items-center justify-between">
                  <Badge variant="blue">{qr.scanCount} scans</Badge>
                  <p className="text-xs text-slate-400">{formatDate(qr.createdAt)}</p>
                </div>
                <Button size="sm" variant="outline" className="w-full"
                  loading={downloading}
                  onClick={() => download({ id: qr.id, productCode: qr.productCode })}>
                  <Download className="h-4 w-4" />Download PNG
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showGenerate} onClose={() => { setShowGenerate(false); setProductId('') }}
        title="Generate QR Code" size="sm">
        <div className="space-y-5">
          <div className="rounded-xl bg-brand-50 border border-brand-100 p-4 text-sm text-brand-700">
            <p className="font-medium mb-1">How it works</p>
            <p className="text-xs text-brand-500">
              The QR code encodes a deep link that opens WhatsApp with a pre-filled order message for the selected product.
            </p>
          </div>
          <Select label="Select Product" required value={selectedProductId}
            onChange={setProductId} options={productOptions} placeholder="Pick a product…" />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowGenerate(false)}>Cancel</Button>
            <Button loading={generating} disabled={!selectedProductId}
              onClick={() => generate(selectedProductId, { onSuccess: () => { setShowGenerate(false); setProductId('') } })}>
              Generate QR Code
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
