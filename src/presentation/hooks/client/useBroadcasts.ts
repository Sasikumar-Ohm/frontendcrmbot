import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getBroadcastsUseCase,
  createBroadcastUseCase,
  sendBroadcastUseCase,
} from '@/application/usecases/client/broadcastUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { BroadcastFormData } from '@/shared/types'

export function useBroadcasts() {
  return useQuery({
    queryKey: ['broadcasts'],
    queryFn: getBroadcastsUseCase,
  })
}

export function useCreateBroadcast() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: BroadcastFormData) => createBroadcastUseCase(data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Broadcast created!' }))
      queryClient.invalidateQueries({ queryKey: ['broadcasts'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Failed to create', message: getErrorMessage(err) })),
  })
}

export function useSendBroadcast() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => sendBroadcastUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Broadcast sending!' }))
      queryClient.invalidateQueries({ queryKey: ['broadcasts'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Send failed', message: getErrorMessage(err) })),
  })
}
