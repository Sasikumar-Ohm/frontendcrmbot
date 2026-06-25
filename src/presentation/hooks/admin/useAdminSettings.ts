import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import { adminService } from '@/infrastructure/http/admin/adminService'
import { getErrorMessage } from '@/shared/lib/utils'

export function useAdminSettings() {
  return useQuery({
    queryKey: ['admin-settings'],
    queryFn: adminService.getAdminSettings,
  })
}

export function useUpdateAdminSettings() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: adminService.updateAdminSettings,
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Settings saved' }))
      queryClient.invalidateQueries({ queryKey: ['admin-settings'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Save failed', message: getErrorMessage(err) })),
  })
}
