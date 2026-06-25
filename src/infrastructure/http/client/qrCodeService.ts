import { apiClient } from '@/shared/lib/axios'
import type { QrCodeResponse } from '@/shared/types'

export const qrCodeService = {
  getAll: () =>
    apiClient.get<QrCodeResponse[]>('/client/qrcodes').then(r => r.data),

  generate: (productId: string) =>
    apiClient.post<QrCodeResponse>('/client/qrcodes', { productId }).then(r => r.data),

  download: (id: string) =>
    apiClient.get(`/client/qrcodes/${id}/download`, { responseType: 'blob' }).then(r => r.data as Blob),

  downloadAll: () =>
    apiClient.get('/client/qrcodes/bulk-zip', { responseType: 'blob' }).then(r => r.data as Blob),
}
