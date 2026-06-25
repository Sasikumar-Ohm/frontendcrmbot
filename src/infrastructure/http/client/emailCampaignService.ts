import { apiClient } from '@/shared/lib/axios'
import type { Page, EmailCampaignResponse, EmailCampaignRequest } from '@/shared/types'

export const emailCampaignService = {
  list: (params?: { page?: number }) =>
    apiClient.get<Page<EmailCampaignResponse>>('/client/email-campaigns', { params: { size: 20, ...params } }).then(r => r.data),

  get: (id: string) =>
    apiClient.get<EmailCampaignResponse>(`/client/email-campaigns/${id}`).then(r => r.data),

  create: (data: EmailCampaignRequest) =>
    apiClient.post<EmailCampaignResponse>('/client/email-campaigns', data).then(r => r.data),

  update: (id: string, data: EmailCampaignRequest) =>
    apiClient.put<EmailCampaignResponse>(`/client/email-campaigns/${id}`, data).then(r => r.data),

  sendNow: (id: string, emails?: string[]) =>
    apiClient.post(`/client/email-campaigns/${id}/send`, { emails }).then(r => r.data),

  cancel: (id: string) =>
    apiClient.patch(`/client/email-campaigns/${id}/cancel`).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/client/email-campaigns/${id}`),
}
