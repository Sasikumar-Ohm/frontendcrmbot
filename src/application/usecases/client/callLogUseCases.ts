import { callLogService } from '@/infrastructure/http/client/callLogService'
import type { CallLogRequest } from '@/shared/types'

export const getCallLogsUseCase           = (params: { page?: number; size?: number }) => callLogService.list(params)
export const getCallLogsByCustomerUseCase = (customerId: string)                        => callLogService.byCustomer(customerId)
export const getCallLogsByLeadUseCase     = (leadId: string)                            => callLogService.byLead(leadId)
export const getCallLogsByDealUseCase     = (dealId: string)                            => callLogService.byDeal(dealId)
export const createCallLogUseCase         = (data: CallLogRequest)                      => callLogService.create(data)
export const deleteCallLogUseCase         = (id: string)                                => callLogService.delete(id)
