import { apiClient } from '@/shared/lib/axios'
import type { Page, CustomerResponse, CustomerDetail, CustomerNoteResponse, CustomerActivityResponse } from '@/shared/types'

export const customerService = {
  getAll: (params: { page?: number; size?: number }) =>
    apiClient.get<Page<CustomerResponse>>('/client/customers', { params }).then(r => r.data),

  getById: (id: string) =>
    apiClient.get<CustomerDetail>(`/client/customers/${id}`).then(r => r.data),

  updateName: (id: string, name: string) =>
    apiClient.patch<CustomerResponse>(`/client/customers/${id}/name`, { name }).then(r => r.data),

  optOut: (id: string) =>
    apiClient.put(`/client/customers/${id}/opt-out`),

  exportCsv: () =>
    apiClient.get('/client/customers/export', { responseType: 'blob' }).then(r => r.data as Blob),

  getNotes: (customerId: string) =>
    apiClient.get<CustomerNoteResponse[]>(`/client/customers/${customerId}/notes`).then(r => r.data),

  addNote: (customerId: string, content: string) =>
    apiClient.post<CustomerNoteResponse>(`/client/customers/${customerId}/notes`, { content }).then(r => r.data),

  updateNote: (customerId: string, noteId: string, content: string) =>
    apiClient.put<CustomerNoteResponse>(`/client/customers/${customerId}/notes/${noteId}`, { content }).then(r => r.data),

  deleteNote: (customerId: string, noteId: string) =>
    apiClient.delete(`/client/customers/${customerId}/notes/${noteId}`),

  getTimeline: (customerId: string, page = 0) =>
    apiClient.get<Page<CustomerActivityResponse>>(`/client/customers/${customerId}/timeline`, { params: { page, size: 20 } }).then(r => r.data),

  search: (q: string) =>
    apiClient.get<CustomerResponse[]>('/client/customers/search', { params: { q } }).then(r => r.data),
}
