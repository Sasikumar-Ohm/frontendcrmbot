import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { setStatusFilter, setDateRange, setPage, resetFilters } from '@/infrastructure/store/slices/orderSlice'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getOrdersUseCase,
  updateOrderStatusUseCase,
  exportOrdersUseCase,
} from '@/application/usecases/client/orderUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { OrderStatus } from '@/shared/types'

export function useOrderFilters() {
  const dispatch = useAppDispatch()
  const filters = useAppSelector(s => s.orders.filters)
  return {
    filters,
    setStatus:    (status: string)                       => dispatch(setStatusFilter(status)),
    setDateRange: (from: string, to: string)             => dispatch(setDateRange({ from, to })),
    setPage:      (page: number)                         => dispatch(setPage(page)),
    reset:        ()                                     => dispatch(resetFilters()),
  }
}

export function useOrders() {
  const filters = useAppSelector(s => s.orders.filters)
  return useQuery({
    queryKey: ['orders', filters],
    queryFn: () => getOrdersUseCase({
      status: (filters.status && filters.status !== 'ALL') ? filters.status : undefined,
      from:   filters.from   || undefined,
      to:     filters.to     || undefined,
      page:   filters.page,
      size:   filters.size,
    }),
  })
}

export function useRecentOrders() {
  return useQuery({
    queryKey: ['orders-recent'],
    queryFn: () => getOrdersUseCase({ size: 5, sort: 'createdAt,desc' }),
  })
}

export function useUpdateOrderStatus() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateOrderStatusUseCase(id, status),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Order status updated' }))
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useExportOrders() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: exportOrdersUseCase,
    onSuccess: () => dispatch(addToast({ type: 'success', title: 'Orders exported' })),
    onError:   (err) => dispatch(addToast({ type: 'error', title: 'Export failed', message: getErrorMessage(err) })),
  })
}
