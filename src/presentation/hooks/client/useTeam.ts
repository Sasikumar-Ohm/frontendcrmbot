import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getTeamUseCase, inviteTeamMemberUseCase, updateTeamRoleUseCase,
  deactivateTeamMemberUseCase, reactivateTeamMemberUseCase,
  removeTeamMemberUseCase, resendInviteUseCase,
} from '@/application/usecases/client/teamUseCases'
import { getErrorMessage } from '@/shared/lib/utils'

export function useTeam() {
  return useQuery({
    queryKey: ['team'],
    queryFn: getTeamUseCase,
  })
}

export function useInviteTeamMember() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: { email: string; name?: string; teamRole: string }) => inviteTeamMemberUseCase(data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Invitation sent' }))
      queryClient.invalidateQueries({ queryKey: ['team'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Invite failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateTeamRole() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, teamRole }: { id: string; teamRole: string }) => updateTeamRoleUseCase(id, teamRole),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Role updated' }))
      queryClient.invalidateQueries({ queryKey: ['team'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useDeactivateTeamMember() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deactivateTeamMemberUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Member deactivated' }))
      queryClient.invalidateQueries({ queryKey: ['team'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) })),
  })
}

export function useReactivateTeamMember() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => reactivateTeamMemberUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Member reactivated' }))
      queryClient.invalidateQueries({ queryKey: ['team'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) })),
  })
}

export function useRemoveTeamMember() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => removeTeamMemberUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Member removed' }))
      queryClient.invalidateQueries({ queryKey: ['team'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Remove failed', message: getErrorMessage(err) })),
  })
}

export function useResendInvite() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: (id: string) => resendInviteUseCase(id),
    onSuccess: () => dispatch(addToast({ type: 'success', title: 'Invite resent' })),
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) })),
  })
}
