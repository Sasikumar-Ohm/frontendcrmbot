import { ticketService } from '@/infrastructure/http/client/ticketService'
import type { TicketRequest, TicketStatus } from '@/shared/types'

export const getTicketsUseCase           = (params: { status?: string; page?: number; size?: number }) => ticketService.list(params)
export const getTicketSummaryUseCase     = ()                                                          => ticketService.summary()
export const getTicketUseCase            = (id: string)                                                => ticketService.get(id)
export const getTicketsByCustomerUseCase = (customerId: string)                                        => ticketService.byCustomer(customerId)
export const createTicketUseCase         = (data: TicketRequest)                                       => ticketService.create(data)
export const updateTicketUseCase         = (id: string, data: TicketRequest)                           => ticketService.update(id, data)
export const updateTicketStatusUseCase   = (id: string, status: TicketStatus)                          => ticketService.updateStatus(id, status)
export const addTicketCommentUseCase     = (id: string, content: string, isInternal: boolean)          => ticketService.addComment(id, content, isInternal)
export const getTicketCommentsUseCase    = (id: string)                                                => ticketService.getComments(id)
export const deleteTicketUseCase         = (id: string)                                                => ticketService.delete(id)
