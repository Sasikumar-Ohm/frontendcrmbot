import { apiClient } from '@/shared/lib/axios'
import type { Page } from '@/shared/types'

export type NotificationType =
  | 'NEW_ORDER' | 'PAYMENT_CONFIRMED' | 'ORDER_STATUS_CHANGED' | 'BROADCAST_DONE'
  | 'NEW_LEAD' | 'LEAD_ASSIGNED' | 'DEAL_WON' | 'DEAL_LOST'
  | 'TICKET_CREATED' | 'TICKET_ASSIGNED' | 'TASK_DUE' | 'TICKET_OVERDUE'

export interface NotificationResponse {
  id: string
  tenantId: string
  type: NotificationType
  title: string
  body: string
  referenceId: string | null
  isRead: boolean
  createdAt: string
}

export const notificationService = {
  list: (params: { page?: number; size?: number; unreadOnly?: boolean }) =>
    apiClient.get<Page<NotificationResponse>>('/client/notifications', { params }).then(r => r.data),

  markRead: (id: string) =>
    apiClient.put(`/client/notifications/${id}/read`).then(r => r.data),
}
