import { useQuery } from '@tanstack/react-query'
import { getDashboardUseCase } from '@/application/usecases/client/dashboardUseCases'

export function useDashboard() {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: getDashboardUseCase,
    refetchInterval: 30_000,
  })
}
