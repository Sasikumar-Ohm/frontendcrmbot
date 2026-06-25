import { qrCodeService } from '@/infrastructure/http/client/qrCodeService'
import { downloadBlob } from '@/shared/lib/utils'

export async function getQrCodesUseCase() {
  return qrCodeService.getAll()
}

export async function generateQrCodeUseCase(productId: string) {
  if (!productId) throw new Error('Product must be selected')
  return qrCodeService.generate(productId)
}

export async function downloadQrCodeUseCase(id: string, productCode: string) {
  const blob = await qrCodeService.download(id)
  downloadBlob(blob, `qr-${productCode}.png`)
}

export async function downloadAllQrCodesUseCase() {
  const blob = await qrCodeService.downloadAll()
  downloadBlob(blob, `qr-codes-${new Date().toISOString().slice(0, 10)}.zip`)
}
