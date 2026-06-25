import { useQuery, useMutation } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import { getSettingsUseCase, updateSettingsUseCase } from '@/application/usecases/client/settingsUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { ClientSettings } from '@/shared/types'

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: getSettingsUseCase,
  })
}

export function useUpdateSettings() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: (data: Partial<ClientSettings>) => updateSettingsUseCase(data),
    onSuccess: () => dispatch(addToast({ type: 'success', title: 'Settings saved' })),
    onError:   (err) =>
      dispatch(addToast({ type: 'error', title: 'Save failed', message: getErrorMessage(err) })),
  })
}
