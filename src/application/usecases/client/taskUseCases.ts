import { taskService } from '@/infrastructure/http/client/taskService'
import type { TaskRequest } from '@/shared/types'

export const getTasksUseCase       = (params: { status?: string; page?: number; size?: number }) => taskService.list(params)
export const getTaskSummaryUseCase = ()                                   => taskService.summary()
export const createTaskUseCase     = (data: TaskRequest)                 => taskService.create(data)
export const updateTaskUseCase     = (id: string, data: TaskRequest)     => taskService.update(id, data)
export const startTaskUseCase      = (id: string)                        => taskService.start(id)
export const completeTaskUseCase   = (id: string)                        => taskService.complete(id)
export const cancelTaskUseCase     = (id: string)                        => taskService.cancel(id)
export const deleteTaskUseCase     = (id: string)                        => taskService.delete(id)
