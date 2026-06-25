import { apiClient } from '@/shared/lib/axios'
import type { BroadcastResponse, BroadcastFormData } from '@/shared/types'

export const broadcastService = {
  getAll: () =>
    apiClient.get<BroadcastResponse[]>('/client/broadcasts').then(r => r.data),

  create: (data: BroadcastFormData) =>
    apiClient.post<BroadcastResponse>('/client/broadcasts', data).then(r => r.data),

  send: (id: string) =>
    apiClient.post<BroadcastResponse>(`/client/broadcasts/${id}/send`).then(r => r.data),
}
