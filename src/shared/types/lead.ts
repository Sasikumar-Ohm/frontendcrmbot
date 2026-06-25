export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'CONVERTED' | 'LOST'
export type LeadSource = 'WHATSAPP' | 'PRODUCT_LINK' | 'MANUAL' | 'BROADCAST' | 'WEBSITE_FORM'

export interface LeadResponse {
  id: string
  tenantId: string
  name: string
  phone: string
  waId: string
  productId: string | null
  message: string
  status: LeadStatus
  source: LeadSource
  notes: string
  followUpAt: string | null
  createdAt: string
  updatedAt: string
  email?: string
  assignedTo?: string
  assignedToName?: string
  companyId?: string
}

export interface LeadFormData {
  name: string
  phone: string
  waId: string
  productId?: string
  message?: string
  notes?: string
  source: LeadSource
  followUpAt?: string
  email?: string
  assignedTo?: string
  companyId?: string
}

export interface LeadFilters {
  status?: string
  productId?: string
  from?: string
  to?: string
  page?: number
  size?: number
  sort?: string
}
