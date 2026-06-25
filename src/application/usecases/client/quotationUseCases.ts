import { quotationService } from '@/infrastructure/http/client/quotationService'
import type { QuotationRequest, QuotationStatus } from '@/shared/types'

export const getQuotationsUseCase           = (params: { page?: number; size?: number }) => quotationService.list(params)
export const getQuotationUseCase            = (id: string)                                => quotationService.get(id)
export const getQuotationsByDealUseCase     = (dealId: string)                            => quotationService.byDeal(dealId)
export const getQuotationsByCustomerUseCase = (customerId: string)                        => quotationService.byCustomer(customerId)
export const createQuotationUseCase         = (data: QuotationRequest)                    => quotationService.create(data)
export const updateQuotationUseCase         = (id: string, data: QuotationRequest)        => quotationService.update(id, data)
export const updateQuotationStatusUseCase   = (id: string, status: QuotationStatus)       => quotationService.updateStatus(id, status)
export const downloadQuotationPdfUseCase    = (id: string, quoteNumber: string)           => quotationService.downloadPdf(id, quoteNumber)
export const sendQuotationByEmailUseCase    = (id: string, email: string)                 => quotationService.sendByEmail(id, email)
export const deleteQuotationUseCase         = (id: string)                                => quotationService.delete(id)
