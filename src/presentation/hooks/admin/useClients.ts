import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { setClientsPage } from '@/infrastructure/store/slices/adminSlice'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getClientsUseCase,
  createClientUseCase,
  updateClientUseCase,
  deleteClientUseCase,
} from '@/application/usecases/admin/adminUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { CreateClientFormData, TenantResponse } from '@/shared/types'

export function useClientsPagination() {
  const dispatch = useAppDispatch()
  const { clientsPage, clientsSize } = useAppSelector(s => s.admin)
  return {
    page: clientsPage,
    size: clientsSize,
    setPage: (p: number) => dispatch(setClientsPage(p)),
  }
}

export function useClients() {
  const { clientsPage, clientsSize } = useAppSelector(s => s.admin)
  return useQuery({
    queryKey: ['clients', { page: clientsPage, size: clientsSize }],
    queryFn: () => getClientsUseCase(clientsPage, clientsSize),
  })
}

export function useCreateClient() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateClientFormData) => createClientUseCase(data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Client onboarded!', message: 'Welcome email will be sent.' }))
      queryClient.invalidateQueries({ queryKey: ['clients'] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Failed to create', message: getErrorMessage(err) })),
  })
}

export function useUpdateClient() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TenantResponse> }) =>
      updateClientUseCase(id, data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Client updated' }))
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useDeleteClient() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteClientUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Client deleted' }))
      queryClient.invalidateQueries({ queryKey: ['clients'] })
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}
