import { apiClient } from '@/shared/lib/axios'
import type { Page, CrmTaskResponse, TaskSummary, TaskRequest } from '@/shared/types'

export const taskService = {
  list: (params: { status?: string; page?: number; size?: number }) =>
    apiClient.get<Page<CrmTaskResponse>>('/client/tasks', { params: { sort: 'dueAt', ...params } }).then(r => r.data),

  summary: () =>
    apiClient.get<TaskSummary>('/client/tasks/summary').then(r => r.data),

  create: (data: TaskRequest) =>
    apiClient.post<CrmTaskResponse>('/client/tasks', data).then(r => r.data),

  update: (id: string, data: TaskRequest) =>
    apiClient.put<CrmTaskResponse>(`/client/tasks/${id}`, data).then(r => r.data),

  start: (id: string) =>
    apiClient.patch<CrmTaskResponse>(`/client/tasks/${id}/start`).then(r => r.data),

  complete: (id: string) =>
    apiClient.patch<CrmTaskResponse>(`/client/tasks/${id}/complete`).then(r => r.data),

  cancel: (id: string) =>
    apiClient.patch<CrmTaskResponse>(`/client/tasks/${id}/cancel`).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/client/tasks/${id}`),

  getByCustomer: (customerId: string) =>
    apiClient.get<CrmTaskResponse[]>(`/client/tasks/by-customer/${customerId}`).then(r => r.data),

  getByDeal: (dealId: string) =>
    apiClient.get<CrmTaskResponse[]>(`/client/tasks/by-deal/${dealId}`).then(r => r.data),
}
