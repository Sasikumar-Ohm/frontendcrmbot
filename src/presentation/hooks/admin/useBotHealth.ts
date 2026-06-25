import { useQuery } from '@tanstack/react-query'
import { getBotHealthUseCase } from '@/application/usecases/admin/adminUseCases'

export function useBotHealth() {
  return useQuery({
    queryKey: ['bot-health'],
    queryFn: getBotHealthUseCase,
    refetchInterval: 30_000,
  })
}
