import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { setCategoryFilter, setPage, resetFilters } from '@/infrastructure/store/slices/productSlice'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getProductsUseCase,
  createProductUseCase,
  updateProductUseCase,
  deleteProductUseCase,
  toggleProductAvailabilityUseCase,
} from '@/application/usecases/client/productUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { ProductFormData } from '@/shared/types'

export function useProductFilters() {
  const dispatch = useAppDispatch()
  const filters = useAppSelector(s => s.products.filters)
  return {
    filters,
    setCategory: (category: string) => dispatch(setCategoryFilter(category)),
    setPage:     (page: number)     => dispatch(setPage(page)),
    reset:       ()                 => dispatch(resetFilters()),
  }
}

export function useProducts() {
  const filters = useAppSelector(s => s.products.filters)
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => getProductsUseCase({
      category: (filters.category && filters.category !== 'ALL') ? filters.category : undefined,
      page:     filters.page,
      size:     filters.size,
    }),
  })
}

export function useCreateProduct() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ data, imageFile }: { data: ProductFormData; imageFile?: File }) =>
      createProductUseCase(data, imageFile),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Product created' }))
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Create failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateProduct() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data, imageFile }: { id: string; data: ProductFormData; imageFile?: File }) =>
      updateProductUseCase(id, data, imageFile),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Product updated' }))
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useDeleteProduct() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteProductUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Product deleted' }))
      queryClient.invalidateQueries({ queryKey: ['products'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}

export function useToggleProduct() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => toggleProductAvailabilityUseCase(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
    onError:   (err) =>
      dispatch(addToast({ type: 'error', title: 'Toggle failed', message: getErrorMessage(err) })),
  })
}
