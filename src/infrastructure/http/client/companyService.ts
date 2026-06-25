import { apiClient } from '@/shared/lib/axios'
import type { Page, CompanyResponse, CompanyRequest } from '@/shared/types'

export const companyService = {
  list: (params: { page?: number; size?: number }) =>
    apiClient.get<Page<CompanyResponse>>('/client/companies', { params }).then(r => r.data),

  get: (id: string) =>
    apiClient.get<CompanyResponse>(`/client/companies/${id}`).then(r => r.data),

  create: (data: CompanyRequest) =>
    apiClient.post<CompanyResponse>('/client/companies', data).then(r => r.data),

  update: (id: string, data: CompanyRequest) =>
    apiClient.put<CompanyResponse>(`/client/companies/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/client/companies/${id}`),

  search: (q: string) =>
    apiClient.get<CompanyResponse[]>('/client/companies/search', { params: { q } }).then(r => r.data),
}
