import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getDealsUseCase, getDealPipelineUseCase, createDealUseCase,
  updateDealUseCase, moveDealStageUseCase, convertLeadToDealUseCase, deleteDealUseCase,
} from '@/application/usecases/client/dealUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { DealRequest } from '@/shared/types'

export function useDeals(params: { stage?: string; page?: number; size?: number } = {}) {
  return useQuery({
    queryKey: ['deals', params],
    queryFn: () => getDealsUseCase(params),
  })
}

export function useDealPipeline() {
  return useQuery({
    queryKey: ['deals-pipeline'],
    queryFn: getDealPipelineUseCase,
  })
}

export function useCreateDeal() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: DealRequest) => createDealUseCase(data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Deal created' }))
      queryClient.invalidateQueries({ queryKey: ['deals'] })
      queryClient.invalidateQueries({ queryKey: ['deals-pipeline'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Create failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateDeal() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: DealRequest }) => updateDealUseCase(id, data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Deal updated' }))
      queryClient.invalidateQueries({ queryKey: ['deals'] })
      queryClient.invalidateQueries({ queryKey: ['deals-pipeline'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useMoveDealStage() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) => moveDealStageUseCase(id, stage),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Stage updated' }))
      queryClient.invalidateQueries({ queryKey: ['deals'] })
      queryClient.invalidateQueries({ queryKey: ['deals-pipeline'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Move failed', message: getErrorMessage(err) })),
  })
}

export function useConvertLeadToDeal() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (leadId: string) => convertLeadToDealUseCase(leadId),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Lead converted to deal' }))
      queryClient.invalidateQueries({ queryKey: ['deals'] })
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Convert failed', message: getErrorMessage(err) })),
  })
}

export function useDeleteDeal() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteDealUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Deal deleted' }))
      queryClient.invalidateQueries({ queryKey: ['deals'] })
      queryClient.invalidateQueries({ queryKey: ['deals-pipeline'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}
