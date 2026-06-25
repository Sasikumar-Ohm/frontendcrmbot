import { apiClient } from '@/shared/lib/axios'

export interface WhatsAppConnectResponse {
  authUrl: string
}

export interface WhatsAppStatus {
  connected: boolean
  phoneNumber?: string
}

export const whatsappService = {
  getConnectUrl: () =>
    apiClient.get<WhatsAppConnectResponse>('/client/whatsapp/connect').then(r => r.data),

  getStatus: () =>
    apiClient.get<WhatsAppStatus>('/client/whatsapp/status').then(r => r.data),
}
