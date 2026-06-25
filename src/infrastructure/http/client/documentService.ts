import { apiClient } from '@/shared/lib/axios'
import type { DocumentResponse } from '@/shared/types'

export const documentService = {
  upload: (file: File, params: { customerId?: string; leadId?: string; dealId?: string; ticketId?: string }) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiClient.post<DocumentResponse>('/client/documents', fd, {
      params,
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data)
  },

  byCustomer: (customerId: string) =>
    apiClient.get<DocumentResponse[]>(`/client/documents/by-customer/${customerId}`).then(r => r.data),

  byLead: (leadId: string) =>
    apiClient.get<DocumentResponse[]>(`/client/documents/by-lead/${leadId}`).then(r => r.data),

  byDeal: (dealId: string) =>
    apiClient.get<DocumentResponse[]>(`/client/documents/by-deal/${dealId}`).then(r => r.data),

  byTicket: (ticketId: string) =>
    apiClient.get<DocumentResponse[]>(`/client/documents/by-ticket/${ticketId}`).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/client/documents/${id}`),
}
