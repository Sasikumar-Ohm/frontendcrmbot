import { dashboardService } from '@/infrastructure/http/client/dashboardService'

export async function getDashboardUseCase() {
  return dashboardService.get()
}
