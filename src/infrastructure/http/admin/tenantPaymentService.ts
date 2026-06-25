import { apiClient } from '@/shared/lib/axios'
import type { TenantPaymentResponse, TenantPaymentRequest, Page } from '@/shared/types'

export const tenantPaymentService = {
  list: (tenantId: string) =>
    apiClient.get<TenantPaymentResponse[] | Page<TenantPaymentResponse>>(`/admin/clients/${tenantId}/payments`)
      .then(r => Array.isArray(r.data) ? r.data : (r.data as Page<TenantPaymentResponse>).content),

  record: (tenantId: string, data: TenantPaymentRequest) =>
    apiClient.post<TenantPaymentResponse>(`/admin/clients/${tenantId}/payments`, data).then(r => r.data),

  delete: (tenantId: string, paymentId: string) =>
    apiClient.delete(`/admin/clients/${tenantId}/payments/${paymentId}`),
}
