import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  uploadDocumentUseCase, getDocumentsByCustomerUseCase, getDocumentsByLeadUseCase,
  getDocumentsByDealUseCase, getDocumentsByTicketUseCase, deleteDocumentUseCase,
} from '@/application/usecases/client/documentUseCases'
import { getErrorMessage } from '@/shared/lib/utils'

type EntityParams = { customerId?: string; leadId?: string; dealId?: string; ticketId?: string }

export function useDocumentsByCustomer(customerId: string) {
  return useQuery({ queryKey: ['documents', 'customer', customerId], queryFn: () => getDocumentsByCustomerUseCase(customerId), enabled: !!customerId })
}
export function useDocumentsByLead(leadId: string) {
  return useQuery({ queryKey: ['documents', 'lead', leadId], queryFn: () => getDocumentsByLeadUseCase(leadId), enabled: !!leadId })
}
export function useDocumentsByDeal(dealId: string) {
  return useQuery({ queryKey: ['documents', 'deal', dealId], queryFn: () => getDocumentsByDealUseCase(dealId), enabled: !!dealId })
}
export function useDocumentsByTicket(ticketId: string) {
  return useQuery({ queryKey: ['documents', 'ticket', ticketId], queryFn: () => getDocumentsByTicketUseCase(ticketId), enabled: !!ticketId })
}

export function useUploadDocument(entityParams: EntityParams) {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => uploadDocumentUseCase(file, entityParams),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Document uploaded' }))
      queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Upload failed', message: getErrorMessage(err) })),
  })
}

export function useDeleteDocument() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteDocumentUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Document deleted' }))
      queryClient.invalidateQueries({ queryKey: ['documents'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}
