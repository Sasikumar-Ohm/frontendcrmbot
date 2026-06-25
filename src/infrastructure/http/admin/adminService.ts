import { apiClient } from '@/shared/lib/axios'
import type { AdminDashboardData, Page, TenantResponse, CreateClientFormData, BotHealthEntry } from '@/shared/types'

export interface AdminSettings {
  'meta.app_id': string
  'meta.app_secret': string
  'meta.redirect_uri': string
  'portal.base_url': string
}

export const adminService = {
  getDashboard: () =>
    apiClient.get<AdminDashboardData>('/admin/dashboard').then(r => r.data),

  getClients: (params: { page?: number; size?: number }) =>
    apiClient.get<Page<TenantResponse>>('/admin/clients', { params }).then(r => r.data),

  createClient: (data: CreateClientFormData) =>
    apiClient.post<TenantResponse>('/admin/clients', data).then(r => r.data),

  updateClient: (id: string, data: Partial<TenantResponse>) =>
    apiClient.put<TenantResponse>(`/admin/clients/${id}`, data).then(r => r.data),

  deleteClient: (id: string) =>
    apiClient.delete(`/admin/clients/${id}`),

  getBotHealth: () =>
    apiClient.get<BotHealthEntry[]>('/admin/bot-health').then(r => r.data),

  getAdminSettings: () =>
    apiClient.get<AdminSettings>('/admin/settings').then(r => r.data),

  updateAdminSettings: (data: AdminSettings) =>
    apiClient.put<AdminSettings>('/admin/settings', data).then(r => r.data),
}
