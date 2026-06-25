import { useQuery } from '@tanstack/react-query'
import {
  getAnalyticsUseCase,
  getCrmDashboardUseCase,
  getRevenueUseCase,
  getLeadsAnalyticsUseCase,
  getDealsAnalyticsUseCase,
  getCustomersAnalyticsUseCase,
} from '@/application/usecases/client/analyticsUseCases'
import type { AnalyticsParams } from '@/infrastructure/http/client/analyticsService'

export function useAnalytics(params: AnalyticsParams) {
  return useQuery({
    queryKey: ['analytics', params],
    queryFn: () => getAnalyticsUseCase(params),
    enabled: !!params.from && !!params.to,
  })
}

export function useCrmDashboard() {
  return useQuery({ queryKey: ['crm-dashboard'], queryFn: getCrmDashboardUseCase })
}

export function useRevenueAnalytics(from: string, to: string, granularity?: string) {
  return useQuery({
    queryKey: ['analytics-revenue', from, to, granularity],
    queryFn: () => getRevenueUseCase(from, to, granularity),
    enabled: !!from && !!to,
  })
}

export function useLeadsAnalytics(from: string, to: string) {
  return useQuery({
    queryKey: ['analytics-leads', from, to],
    queryFn: () => getLeadsAnalyticsUseCase(from, to),
    enabled: !!from && !!to,
  })
}

export function useDealsAnalytics() {
  return useQuery({ queryKey: ['analytics-deals'], queryFn: getDealsAnalyticsUseCase })
}

export function useCustomersAnalytics(from: string, to: string) {
  return useQuery({
    queryKey: ['analytics-customers', from, to],
    queryFn: () => getCustomersAnalyticsUseCase(from, to),
    enabled: !!from && !!to,
  })
}
