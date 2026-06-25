import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import {
  getTasksUseCase, getTaskSummaryUseCase, createTaskUseCase,
  updateTaskUseCase, startTaskUseCase, completeTaskUseCase, cancelTaskUseCase, deleteTaskUseCase,
} from '@/application/usecases/client/taskUseCases'
import { getErrorMessage } from '@/shared/lib/utils'
import type { TaskRequest } from '@/shared/types'

export function useTasks(params: { status?: string; page?: number; size?: number } = {}) {
  return useQuery({
    queryKey: ['tasks', params],
    queryFn: () => getTasksUseCase(params),
  })
}

export function useTaskSummary() {
  return useQuery({
    queryKey: ['tasks-summary'],
    queryFn: getTaskSummaryUseCase,
  })
}

export function useCreateTask() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data: TaskRequest) => createTaskUseCase(data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Task created' }))
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['tasks-summary'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Create failed', message: getErrorMessage(err) })),
  })
}

export function useUpdateTask() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: TaskRequest }) => updateTaskUseCase(id, data),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Task updated' }))
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Update failed', message: getErrorMessage(err) })),
  })
}

export function useStartTask() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => startTaskUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Task started' }))
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['tasks-summary'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) })),
  })
}

export function useCompleteTask() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => completeTaskUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Task completed' }))
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['tasks-summary'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) })),
  })
}

export function useCancelTask() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => cancelTaskUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Task cancelled' }))
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['tasks-summary'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Failed', message: getErrorMessage(err) })),
  })
}

export function useDeleteTask() {
  const dispatch = useAppDispatch()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteTaskUseCase(id),
    onSuccess: () => {
      dispatch(addToast({ type: 'success', title: 'Task deleted' }))
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      queryClient.invalidateQueries({ queryKey: ['tasks-summary'] })
    },
    onError: (err) => dispatch(addToast({ type: 'error', title: 'Delete failed', message: getErrorMessage(err) })),
  })
}
