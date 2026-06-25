import { apiClient } from '@/shared/lib/axios'
import type { Page, DealResponse, PipelineSummary, DealRequest } from '@/shared/types'

export const dealService = {
  list: (params: { stage?: string; page?: number; size?: number }) =>
    apiClient.get<Page<DealResponse>>('/client/deals', { params }).then(r => r.data),

  pipeline: () =>
    apiClient.get<PipelineSummary>('/client/deals/pipeline').then(r => r.data),

  create: (data: DealRequest) =>
    apiClient.post<DealResponse>('/client/deals', data).then(r => r.data),

  update: (id: string, data: DealRequest) =>
    apiClient.put<DealResponse>(`/client/deals/${id}`, data).then(r => r.data),

  moveStage: (id: string, stage: string) =>
    apiClient.patch<DealResponse>(`/client/deals/${id}/stage`, { stage }).then(r => r.data),

  convertFromLead: (leadId: string) =>
    apiClient.post<DealResponse>(`/client/deals/convert-lead/${leadId}`).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/client/deals/${id}`),

  getByCustomer: (customerId: string) =>
    apiClient.get<DealResponse[]>(`/client/deals/by-customer/${customerId}`).then(r => r.data),

  search: (q: string) =>
    apiClient.get<DealResponse[]>('/client/deals/search', { params: { q } }).then(r => r.data),
}
