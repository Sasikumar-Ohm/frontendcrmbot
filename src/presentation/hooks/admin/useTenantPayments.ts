import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import { tenantPaymentService } from '@/infrastructure/http/admin/tenantPaymentService'
import { getErrorMessage } from '@/shared/lib/utils'
import type { TenantPaymentRequest } from '@/shared/types'

export function useTenantPayments(tenantId: string) {
  return useQuery({
    queryKey: ['tenant-payments', tenantId],
    queryFn: () => tenantPaymentService.list(tenantId),
    enabled: !!tenantId,
  })
}

export function useRecordPayment(tenantId: string) {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: TenantPaymentRequest) => tenantPaymentService.record(tenantId, data),
    onSuccess: (payment) => {
      dispatch(addToast({ type: 'success', title: `Payment recorded. Plan updated to ${payment.plan}.` }))
      queryClient.invalidateQueries({ queryKey: ['tenant-payments', tenantId] })
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Failed to record payment', message: getErrorMessage(err) })),
  })
}

export function useDeletePayment(tenantId: string) {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (paymentId: string) => tenantPaymentService.delete(tenantId, paymentId),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Payment deleted' }))
      queryClient.invalidateQueries({ queryKey: ['tenant-payments', tenantId] })
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}
