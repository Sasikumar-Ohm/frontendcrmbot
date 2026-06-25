import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { setStatusFilter, setDateRange, setPage, resetFilters } from '@/infrastructure/store/slices/leadSlice'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getLeadsUseCase, getLeadUseCase, createLeadUseCase,
  updateLeadUseCase, updateLeadStatusUseCase, deleteLeadUseCase,
  assignLeadUseCase, importLeadsUseCase,
} from '@/application/usecases/client/leadUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { LeadFormData, LeadStatus } from '@/shared/types/lead'

export function useLeadFilters() {
  const dispatch = useAppDispatch()
  const filters  = useAppSelector(s => s.leads.filters)
  return {
    filters,
    setStatus:    (status: string)               => dispatch(setStatusFilter(status)),
    setDateRange: (from: string, to: string)     => dispatch(setDateRange({ from, to })),
    setPage:      (page: number)                 => dispatch(setPage(page)),
    reset:        ()                             => dispatch(resetFilters()),
  }
}

export function useLeads() {
  const filters = useAppSelector(s => s.leads.filters)
  return useQuery({
    queryKey: ['leads', filters],
    queryFn: () => getLeadsUseCase({
      status: (filters.status && filters.status !== 'ALL') ? filters.status : undefined,
      from:   filters.from || undefined,
      to:     filters.to   || undefined,
      page:   filters.page,
      size:   filters.size,
      sort:   'createdAt,desc',
    }),
  })
}

export function useLead(id: string) {
  return useQuery({
    queryKey: ['lead', id],
    queryFn: () => getLeadUseCase(id),
    enabled: !!id,
  })
}

export function useCreateLead() {
  const dispatch     = useAppDispatch()
  const queryClient  = useQueryClient()
  return useMutation({
    mutationFn: (data: LeadFormData) => createLeadUseCase(data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Lead created' }))
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Create failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateLead() {
  const dispatch     = useAppDispatch()
  const queryClient  = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<LeadFormData> }) => updateLeadUseCase(id, data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Lead updated' }))
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateLeadStatus() {
  const dispatch     = useAppDispatch()
  const queryClient  = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: LeadStatus }) => updateLeadStatusUseCase(id, status),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Status updated' }))
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useDeleteLead() {
  const dispatch     = useAppDispatch()
  const queryClient  = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteLeadUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Lead deleted' }))
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (err) =>
      dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}

export function useAssignLead() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, teamMemberId }: { id: string; teamMemberId: string }) =>
      assignLeadUseCase(id, teamMemberId),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Lead assigned' }))
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Assign failed', message: getErrorMessage(err) })),
  })
}

export function useImportLeads() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => importLeadsUseCase(file),
    onSuccess: (data) => {
      dispatch(addToast({ type: 'success', title: `Imported ${data.imported} leads` }))
      queryClient.invalidateQueries({ queryKey: ['leads'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Import failed', message: getErrorMessage(err) })),
  })
}
