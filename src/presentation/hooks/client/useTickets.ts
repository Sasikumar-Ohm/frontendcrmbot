import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getTicketsUseCase, getTicketSummaryUseCase, getTicketUseCase,
  getTicketsByCustomerUseCase, createTicketUseCase, updateTicketUseCase,
  updateTicketStatusUseCase, addTicketCommentUseCase, getTicketCommentsUseCase,
  deleteTicketUseCase,
} from '@/application/usecases/client/ticketUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { TicketRequest, TicketStatus } from '@/shared/types'

export function useTickets(params: { status?: string; page?: number; size?: number } = {}) {
  return useQuery({
    queryKey: ['tickets', params],
    queryFn: () => getTicketsUseCase(params),
  })
}

export function useTicketSummary() {
  return useQuery({
    queryKey: ['ticket-summary'],
    queryFn: getTicketSummaryUseCase,
  })
}

export function useTicket(id: string) {
  return useQuery({
    queryKey: ['ticket', id],
    queryFn: () => getTicketUseCase(id),
    enabled: !!id,
  })
}

export function useTicketsByCustomer(customerId: string) {
  return useQuery({
    queryKey: ['tickets', 'customer', customerId],
    queryFn: () => getTicketsByCustomerUseCase(customerId),
    enabled: !!customerId,
  })
}

export function useCreateTicket() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: TicketRequest) => createTicketUseCase(data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Ticket created' }))
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['ticket-summary'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Create failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateTicket() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: TicketRequest }) => updateTicketUseCase(id, data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Ticket updated' }))
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateTicketStatus() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: TicketStatus }) => updateTicketStatusUseCase(id, status),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Status updated' }))
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['ticket-summary'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useAddTicketComment(ticketId: string) {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ content, isInternal }: { content: string; isInternal: boolean }) =>
      addTicketCommentUseCase(ticketId, content, isInternal),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ticket-comments', ticketId] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Failed to post comment', message: getErrorMessage(err) })),
  })
}

export function useTicketComments(ticketId: string) {
  return useQuery({
    queryKey: ['ticket-comments', ticketId],
    queryFn: () => getTicketCommentsUseCase(ticketId),
    enabled: !!ticketId,
  })
}

export function useDeleteTicket() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteTicketUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Ticket deleted' }))
      queryClient.invalidateQueries({ queryKey: ['tickets'] })
      queryClient.invalidateQueries({ queryKey: ['ticket-summary'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}
