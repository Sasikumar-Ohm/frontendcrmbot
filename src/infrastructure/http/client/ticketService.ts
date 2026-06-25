import { apiClient } from '@/shared/lib/axios'
import type { Page, TicketResponse, TicketRequest, TicketStatus, TicketComment } from '@/shared/types'

export const ticketService = {
  list: (params: { status?: string; page?: number; size?: number }) =>
    apiClient.get<Page<TicketResponse>>('/client/tickets', { params }).then(r => r.data),

  summary: () =>
    apiClient.get<Record<TicketStatus, number>>('/client/tickets/summary').then(r => r.data),

  get: (id: string) =>
    apiClient.get<TicketResponse>(`/client/tickets/${id}`).then(r => r.data),

  byCustomer: (customerId: string) =>
    apiClient.get<TicketResponse[]>(`/client/tickets/by-customer/${customerId}`).then(r => r.data),

  create: (data: TicketRequest) =>
    apiClient.post<TicketResponse>('/client/tickets', data).then(r => r.data),

  update: (id: string, data: TicketRequest) =>
    apiClient.put<TicketResponse>(`/client/tickets/${id}`, data).then(r => r.data),

  updateStatus: (id: string, status: TicketStatus) =>
    apiClient.patch<TicketResponse>(`/client/tickets/${id}/status`, { status }).then(r => r.data),

  addComment: (id: string, content: string, isInternal: boolean) =>
    apiClient.post<TicketComment>(`/client/tickets/${id}/comments`, { content, isInternal }).then(r => r.data),

  getComments: (id: string) =>
    apiClient.get<TicketComment[]>(`/client/tickets/${id}/comments`).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/client/tickets/${id}`),
}
