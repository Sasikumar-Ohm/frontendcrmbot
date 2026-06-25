import type { Plan, PlanStatus } from '@/shared/types'

export interface Tenant {
  id: string
  businessName: string
  whatsappPhoneNumber: string
  whatsappPhoneId: string
  plan: Plan
  planStatus: PlanStatus
  isActive: boolean
  createdAt: string
  totalOrders: number
  totalCustomers: number
  ownerName?: string
  email?: string
}
