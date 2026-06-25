import { useQuery } from '@tanstack/react-query'
import { getAdminDashboardUseCase } from '@/application/usecases/admin/adminUseCases'

export function useAdminDashboard() {
  return useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: getAdminDashboardUseCase,
    refetchInterval: 60_000,
  })
}
