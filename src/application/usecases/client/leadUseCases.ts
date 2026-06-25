import { leadService } from '@/infrastructure/http/client/leadService'
import type { LeadFormData, LeadFilters, LeadStatus } from '@/shared/types/lead'

export const getLeadsUseCase       = (filters: LeadFilters)               => leadService.getAll(filters)
export const getLeadUseCase        = (id: string)                         => leadService.getById(id)
export const createLeadUseCase     = (data: LeadFormData)                 => leadService.create(data)
export const updateLeadUseCase     = (id: string, data: Partial<LeadFormData>) => leadService.update(id, data)
export const updateLeadStatusUseCase = (id: string, status: LeadStatus)   => leadService.updateStatus(id, status)
export const deleteLeadUseCase       = (id: string)                         => leadService.delete(id)
export const assignLeadUseCase       = (id: string, teamMemberId: string)    => leadService.assign(id, teamMemberId)
export const importLeadsUseCase      = (file: File)                          => leadService.importExcel(file)
