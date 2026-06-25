import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getCallLogsUseCase, getCallLogsByCustomerUseCase,
  getCallLogsByLeadUseCase, getCallLogsByDealUseCase,
  createCallLogUseCase, deleteCallLogUseCase,
} from '@/application/usecases/client/callLogUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { CallLogRequest } from '@/shared/types'

export function useCallLogs(params: { page?: number; size?: number } = {}) {
  return useQuery({
    queryKey: ['call-logs', params],
    queryFn: () => getCallLogsUseCase(params),
  })
}

export function useCallLogsByCustomer(customerId: string) {
  return useQuery({
    queryKey: ['call-logs', 'customer', customerId],
    queryFn: () => getCallLogsByCustomerUseCase(customerId),
    enabled: !!customerId,
  })
}

export function useCallLogsByLead(leadId: string) {
  return useQuery({
    queryKey: ['call-logs', 'lead', leadId],
    queryFn: () => getCallLogsByLeadUseCase(leadId),
    enabled: !!leadId,
  })
}

export function useCallLogsByDeal(dealId: string) {
  return useQuery({
    queryKey: ['call-logs', 'deal', dealId],
    queryFn: () => getCallLogsByDealUseCase(dealId),
    enabled: !!dealId,
  })
}

export function useCreateCallLog() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CallLogRequest) => createCallLogUseCase(data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Call logged' }))
      queryClient.invalidateQueries({ queryKey: ['call-logs'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Failed to log call', message: getErrorMessage(err) })),
  })
}

export function useDeleteCallLog() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteCallLogUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Call log deleted' }))
      queryClient.invalidateQueries({ queryKey: ['call-logs'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}
