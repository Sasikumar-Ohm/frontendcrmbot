import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getEmailCampaignsUseCase, createEmailCampaignUseCase, updateEmailCampaignUseCase,
  sendEmailCampaignUseCase, cancelEmailCampaignUseCase, deleteEmailCampaignUseCase,
} from '@/application/usecases/client/emailCampaignUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { EmailCampaignRequest } from '@/shared/types'

export function useEmailCampaigns(page = 0) {
  return useQuery({
    queryKey: ['email-campaigns', page],
    queryFn: () => getEmailCampaignsUseCase({ page }),
  })
}

export function useCreateEmailCampaign() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: EmailCampaignRequest) => createEmailCampaignUseCase(data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Campaign created' }))
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Create failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateEmailCampaign() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: EmailCampaignRequest }) => updateEmailCampaignUseCase(id, data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Campaign updated' }))
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useSendEmailCampaign() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, emails }: { id: string; emails?: string[] }) => sendEmailCampaignUseCase(id, emails),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Campaign sent' }))
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Send failed', message: getErrorMessage(err) })),
  })
}

export function useCancelEmailCampaign() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => cancelEmailCampaignUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Campaign cancelled' }))
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Cancel failed', message: getErrorMessage(err) })),
  })
}

export function useDeleteEmailCampaign() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteEmailCampaignUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Campaign deleted' }))
      queryClient.invalidateQueries({ queryKey: ['email-campaigns'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}
