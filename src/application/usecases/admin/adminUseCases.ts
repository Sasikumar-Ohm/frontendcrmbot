import { adminService } from '@/infrastructure/http/admin/adminService'
import type { CreateClientFormData, TenantResponse } from '@/shared/types'

export async function getAdminDashboardUseCase() {
  return adminService.getDashboard()
}

export async function getClientsUseCase(page: number, size: number) {
  return adminService.getClients({ page, size })
}

export async function createClientUseCase(data: CreateClientFormData) {
  if (!data.businessName?.trim()) throw new Error('Business name is required')
  if (!data.ownerName?.trim()) throw new Error('Owner name is required')
  if (!data.email?.trim()) throw new Error('Email is required')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) throw new Error('Invalid email address')
  if (!data.password?.trim()) throw new Error('Password is required')
  if (!data.whatsappPhoneId?.trim()) throw new Error('WhatsApp Phone ID is required')
  if (!data.whatsappPhoneNumber?.trim()) throw new Error('WhatsApp phone number is required')
  if (!data.whatsappAccessToken?.trim()) throw new Error('WhatsApp access token is required')
  return adminService.createClient(data)
}

export async function updateClientUseCase(id: string, data: Partial<TenantResponse>) {
  if (!id) throw new Error('Client ID is required')
  return adminService.updateClient(id, data)
}

export async function deleteClientUseCase(id: string) {
  if (!id) throw new Error('Client ID is required')
  return adminService.deleteClient(id)
}

export async function getBotHealthUseCase() {
  return adminService.getBotHealth()
}
