import { companyService } from '@/infrastructure/http/client/companyService'
import type { CompanyRequest } from '@/shared/types'

export const getCompaniesUseCase  = (params: { page?: number; size?: number }) => companyService.list(params)
export const getCompanyUseCase    = (id: string)                                => companyService.get(id)
export const createCompanyUseCase = (data: CompanyRequest)                      => companyService.create(data)
export const updateCompanyUseCase = (id: string, data: CompanyRequest)          => companyService.update(id, data)
export const deleteCompanyUseCase = (id: string)                                => companyService.delete(id)
