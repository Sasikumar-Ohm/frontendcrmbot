import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getQuotationsUseCase, getQuotationsByDealUseCase, getQuotationsByCustomerUseCase,
  createQuotationUseCase, updateQuotationUseCase, updateQuotationStatusUseCase,
  downloadQuotationPdfUseCase, sendQuotationByEmailUseCase, deleteQuotationUseCase,
} from '@/application/usecases/client/quotationUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { QuotationRequest, QuotationStatus } from '@/shared/types'

export function useQuotations(params: { page?: number; size?: number } = {}) {
  return useQuery({ queryKey: ['quotations', params], queryFn: () => getQuotationsUseCase(params) })
}
export function useQuotationsByDeal(dealId: string) {
  return useQuery({ queryKey: ['quotations', 'deal', dealId], queryFn: () => getQuotationsByDealUseCase(dealId), enabled: !!dealId })
}
export function useQuotationsByCustomer(customerId: string) {
  return useQuery({ queryKey: ['quotations', 'customer', customerId], queryFn: () => getQuotationsByCustomerUseCase(customerId), enabled: !!customerId })
}

export function useCreateQuotation() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: QuotationRequest) => createQuotationUseCase(data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Quotation created' }))
      queryClient.invalidateQueries({ queryKey: ['quotations'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Create failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateQuotation() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: QuotationRequest }) => updateQuotationUseCase(id, data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Quotation updated' }))
      queryClient.invalidateQueries({ queryKey: ['quotations'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateQuotationStatus() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: QuotationStatus }) => updateQuotationStatusUseCase(id, status),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Status updated' }))
      queryClient.invalidateQueries({ queryKey: ['quotations'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useDownloadQuotationPdf() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: ({ id, quoteNumber }: { id: string; quoteNumber: string }) =>
      downloadQuotationPdfUseCase(id, quoteNumber),
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Download failed', message: getErrorMessage(err) })),
  })
}

export function useSendQuotationByEmail() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: ({ id, email }: { id: string; email: string }) => sendQuotationByEmailUseCase(id, email),
    onSuccess: () => dispatch(addToast({ type: 'success', title: 'Quotation sent' })),
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Send failed', message: getErrorMessage(err) })),
  })
}

export function useDeleteQuotation() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteQuotationUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Quotation deleted' }))
      queryClient.invalidateQueries({ queryKey: ['quotations'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}
