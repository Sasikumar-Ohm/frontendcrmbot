import { analyticsService, type AnalyticsParams } from '@/infrastructure/http/client/analyticsService'

export async function getAnalyticsUseCase(params: AnalyticsParams) {
  if (!params.from || !params.to) throw new Error('Date range is required')
  if (new Date(params.from) > new Date(params.to)) throw new Error('"From" date must be before "To" date')
  return analyticsService.get({ ...params, granularity: params.granularity ?? 'daily' })
}

export const getCrmDashboardUseCase  = ()                                          => analyticsService.getDashboard()
export const getRevenueUseCase       = (from: string, to: string, g?: string)      => analyticsService.getRevenue(from, to, g)
export const getLeadsAnalyticsUseCase = (from: string, to: string)                 => analyticsService.getLeads(from, to)
export const getDealsAnalyticsUseCase = ()                                         => analyticsService.getDeals()
export const getCustomersAnalyticsUseCase = (from: string, to: string)             => analyticsService.getCustomers(from, to)
