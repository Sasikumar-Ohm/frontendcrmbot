import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { setPage } from '@/infrastructure/store/slices/customerSlice'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getCustomersUseCase,
  getCustomerDetailUseCase,
  optOutCustomerUseCase,
  exportCustomersUseCase,
  updateCustomerNameUseCase,
  getCustomerNotesUseCase,
  addCustomerNoteUseCase,
  updateCustomerNoteUseCase,
  deleteCustomerNoteUseCase,
  getCustomerTimelineUseCase,
} from '@/application/usecases/client/customerUseCases'
import { getErrorMessage } from '@/shared/lib/utils'

export function useCustomerPagination() {
  const dispatch = useAppDispatch()
  const { page, size } = useAppSelector(s => s.customers)
  return { page, size, setPage: (p: number) => dispatch(setPage(p)) }
}

export function useCustomers() {
  const { page, size } = useAppSelector(s => s.customers)
  return useQuery({
    queryKey: ['customers', { page, size }],
    queryFn: () => getCustomersUseCase(page, size),
  })
}

export function useCustomerDetail(id: string) {
  return useQuery({
    queryKey: ['customer', id],
    queryFn: () => getCustomerDetailUseCase(id),
    enabled: !!id,
  })
}

export function useOptOutCustomer() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => optOutCustomerUseCase(id),
    onSuccess: (_, id) => {
      dispatch(addToast({ type: 'success', title: 'Customer opted out' }))
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      queryClient.invalidateQueries({ queryKey: ['customer', id] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) })),
  })
}

export function useExportCustomers() {
  const dispatch = useAppDispatch()
  return useMutation({
    mutationFn: exportCustomersUseCase,
    onSuccess: () => dispatch(addToast({ type: 'success', title: 'Customers exported' })),
    onError:   (err) =>
      dispatch(addToast({ type: 'error', title: 'Export failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateCustomerName() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => updateCustomerNameUseCase(id, name),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Name updated' }))
      queryClient.invalidateQueries({ queryKey: ['customers'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useCustomerNotes(customerId: string) {
  return useQuery({
    queryKey: ['customer-notes', customerId],
    queryFn: () => getCustomerNotesUseCase(customerId),
    enabled: !!customerId,
  })
}

export function useAddCustomerNote(customerId: string) {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (content: string) => addCustomerNoteUseCase(customerId, content),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Note added' }))
      queryClient.invalidateQueries({ queryKey: ['customer-notes', customerId] })
      queryClient.invalidateQueries({ queryKey: ['customer-timeline', customerId] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateCustomerNote(customerId: string) {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ noteId, content }: { noteId: string; content: string }) =>
      updateCustomerNoteUseCase(customerId, noteId, content),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Note updated' }))
      queryClient.invalidateQueries({ queryKey: ['customer-notes', customerId] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) })),
  })
}

export function useDeleteCustomerNote(customerId: string) {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (noteId: string) => deleteCustomerNoteUseCase(customerId, noteId),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Note deleted' }))
      queryClient.invalidateQueries({ queryKey: ['customer-notes', customerId] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) })),
  })
}

export function useCustomerTimeline(customerId: string, page = 0) {
  return useQuery({
    queryKey: ['customer-timeline', customerId, page],
    queryFn: () => getCustomerTimelineUseCase(customerId, page),
    enabled: !!customerId,
  })
}
