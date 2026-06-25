import { dealService } from '@/infrastructure/http/client/dealService'
import type { DealRequest } from '@/shared/types'

export const getDealsUseCase         = (params: { stage?: string; page?: number; size?: number }) => dealService.list(params)
export const getDealPipelineUseCase  = ()                                 => dealService.pipeline()
export const createDealUseCase       = (data: DealRequest)               => dealService.create(data)
export const updateDealUseCase       = (id: string, data: DealRequest)   => dealService.update(id, data)
export const moveDealStageUseCase    = (id: string, stage: string)       => dealService.moveStage(id, stage)
export const convertLeadToDealUseCase = (leadId: string)                 => dealService.convertFromLead(leadId)
export const deleteDealUseCase       = (id: string)                      => dealService.delete(id)
export const getDealsByCustomerUseCase = (customerId: string)            => dealService.getByCustomer(customerId)
