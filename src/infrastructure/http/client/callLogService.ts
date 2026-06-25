import { apiClient } from '@/shared/lib/axios'
import type { Page, CallLogResponse, CallLogRequest } from '@/shared/types'

export const callLogService = {
  list: (params: { page?: number; size?: number }) =>
    apiClient.get<Page<CallLogResponse>>('/client/call-logs', { params }).then(r => r.data),

  byCustomer: (customerId: string) =>
    apiClient.get<CallLogResponse[]>(`/client/call-logs/by-customer/${customerId}`).then(r => r.data),

  byLead: (leadId: string) =>
    apiClient.get<CallLogResponse[]>(`/client/call-logs/by-lead/${leadId}`).then(r => r.data),

  byDeal: (dealId: string) =>
    apiClient.get<CallLogResponse[]>(`/client/call-logs/by-deal/${dealId}`).then(r => r.data),

  create: (data: CallLogRequest) =>
    apiClient.post<CallLogResponse>('/client/call-logs', data).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/client/call-logs/${id}`),
}
