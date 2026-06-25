import { apiClient } from '@/shared/lib/axios'
import type { ClientSettings } from '@/shared/types'

export const settingsService = {
  get: () =>
    apiClient.get<ClientSettings>('/client/settings').then(r => r.data),

  update: (data: Partial<ClientSettings>) =>
    apiClient.put<ClientSettings>('/client/settings', data).then(r => r.data),
}
