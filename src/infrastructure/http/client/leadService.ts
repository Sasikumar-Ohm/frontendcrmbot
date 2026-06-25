import { apiClient } from '@/shared/lib/axios'
import type { Page } from '@/shared/types'
import type { LeadResponse, LeadFormData, LeadFilters, LeadStatus } from '@/shared/types/lead'

export const leadService = {
  getAll: (filters: LeadFilters) =>
    apiClient.get<Page<LeadResponse>>('/leads', { params: filters }).then(r => r.data),

  getById: (id: string) =>
    apiClient.get<LeadResponse>(`/leads/${id}`).then(r => r.data),

  create: (data: LeadFormData) =>
    apiClient.post<LeadResponse>('/leads', data).then(r => r.data),

  update: (id: string, data: Partial<LeadFormData>) =>
    apiClient.patch<LeadResponse>(`/leads/${id}`, data).then(r => r.data),

  updateStatus: (id: string, status: LeadStatus) =>
    apiClient.patch<LeadResponse>(`/leads/${id}/status`, { status }).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/leads/${id}`),

  assign: (id: string, teamMemberId: string) =>
    apiClient.patch<LeadResponse>(`/client/leads/${id}/assign`, { teamMemberId }).then(r => r.data),

  importExcel: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiClient.post<{ imported: number; skipped: number; errors: string[] }>('/client/leads/import', fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data)
  },

  search: (q: string) =>
    apiClient.get<LeadResponse[]>('/client/leads/search', { params: { q } }).then(r => r.data),
}
