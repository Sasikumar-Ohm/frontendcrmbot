import { apiClient } from '@/shared/lib/axios'
import type { DashboardData } from '@/shared/types'

export const dashboardService = {
  get: () =>
    apiClient.get<DashboardData>('/client/dashboard').then(r => r.data),
}
