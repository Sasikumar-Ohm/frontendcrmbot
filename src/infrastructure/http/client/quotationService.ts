import { apiClient } from '@/shared/lib/axios'
import type { Page, QuotationResponse, QuotationRequest, QuotationStatus } from '@/shared/types'
import { downloadBlob } from '@/shared/lib/utils'

export const quotationService = {
  list: (params: { page?: number; size?: number }) =>
    apiClient.get<Page<QuotationResponse>>('/client/quotations', { params }).then(r => r.data),

  get: (id: string) =>
    apiClient.get<QuotationResponse>(`/client/quotations/${id}`).then(r => r.data),

  byDeal: (dealId: string) =>
    apiClient.get<QuotationResponse[]>(`/client/quotations/by-deal/${dealId}`).then(r => r.data),

  byCustomer: (customerId: string) =>
    apiClient.get<QuotationResponse[]>(`/client/quotations/by-customer/${customerId}`).then(r => r.data),

  create: (data: QuotationRequest) =>
    apiClient.post<QuotationResponse>('/client/quotations', data).then(r => r.data),

  update: (id: string, data: QuotationRequest) =>
    apiClient.put<QuotationResponse>(`/client/quotations/${id}`, data).then(r => r.data),

  updateStatus: (id: string, status: QuotationStatus) =>
    apiClient.patch<QuotationResponse>(`/client/quotations/${id}/status`, { status }).then(r => r.data),

  downloadPdf: async (id: string, quoteNumber: string) => {
    const blob = await apiClient.get(`/client/quotations/${id}/pdf`, { responseType: 'blob' }).then(r => r.data as Blob)
    downloadBlob(blob, `${quoteNumber}.pdf`)
  },

  sendByEmail: (id: string, email: string) =>
    apiClient.post(`/client/quotations/${id}/send`, { email }).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/client/quotations/${id}`),
}
