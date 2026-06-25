import { documentService } from '@/infrastructure/http/client/documentService'

export const uploadDocumentUseCase         = (file: File, params: { customerId?: string; leadId?: string; dealId?: string; ticketId?: string }) => documentService.upload(file, params)
export const getDocumentsByCustomerUseCase = (customerId: string) => documentService.byCustomer(customerId)
export const getDocumentsByLeadUseCase     = (leadId: string)     => documentService.byLead(leadId)
export const getDocumentsByDealUseCase     = (dealId: string)     => documentService.byDeal(dealId)
export const getDocumentsByTicketUseCase   = (ticketId: string)   => documentService.byTicket(ticketId)
export const deleteDocumentUseCase         = (id: string)         => documentService.delete(id)
