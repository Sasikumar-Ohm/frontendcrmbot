import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getCompaniesUseCase, createCompanyUseCase,
  updateCompanyUseCase, deleteCompanyUseCase,
} from '@/application/usecases/client/companyUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { CompanyRequest } from '@/shared/types'

export function useCompanies(params: { page?: number; size?: number } = {}) {
  return useQuery({
    queryKey: ['companies', params],
    queryFn: () => getCompaniesUseCase(params),
  })
}

export function useCreateCompany() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: CompanyRequest) => createCompanyUseCase(data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Company created' }))
      queryClient.invalidateQueries({ queryKey: ['companies'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Create failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateCompany() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CompanyRequest }) => updateCompanyUseCase(id, data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Company updated' }))
      queryClient.invalidateQueries({ queryKey: ['companies'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useDeleteCompany() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteCompanyUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Company deleted' }))
      queryClient.invalidateQueries({ queryKey: ['companies'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}
