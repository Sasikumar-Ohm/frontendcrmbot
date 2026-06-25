import axios from 'axios'
import { BASE_URL } from '@/shared/lib/axios'

// Plain axios instance — no auth token, no interceptors
const publicClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
})

export interface PublicProduct {
  id: string
  name: string
  description: string
  price: number
  category: string
  imageUrl: string | null
  stockQuantity: number
  isAvailable: boolean
}

export interface PublicEnquiryPayload {
  phone: string
  productId: string
  message?: string
  name?: string
  source: 'PRODUCT_LINK'
}

export const publicService = {
  getProduct: (tenantId: string, productId: string) =>
    publicClient
      .get<PublicProduct>(`/public/products/${tenantId}/${productId}`)
      .then(r => r.data),

  submitEnquiry: (tenantId: string, data: PublicEnquiryPayload) =>
    publicClient
      .post(`/public/leads/${tenantId}`, data)
      .then(r => r.data),
}
