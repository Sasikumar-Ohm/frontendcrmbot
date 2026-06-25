import { apiClient } from '@/shared/lib/axios'
import type { AnalyticsResponse, CrmDashboard, DealPipelineReport } from '@/shared/types'

export interface AnalyticsParams {
  from: string
  to: string
  granularity?: string
}

export const analyticsService = {
  get: (params: AnalyticsParams) =>
    apiClient.get<AnalyticsResponse>('/client/analytics', {
      params: {
        ...params,
        from: `${params.from}T00:00:00`,
        to:   `${params.to}T23:59:59`,
      },
    }).then(r => r.data),

  getDashboard: () =>
    apiClient.get<CrmDashboard>('/client/analytics/dashboard').then(r => r.data),

  getRevenue: (from: string, to: string, granularity = 'daily') =>
    apiClient.get<AnalyticsResponse>('/client/analytics/revenue', { params: { from, to, granularity } }).then(r => r.data),

  getLeads: (from: string, to: string) =>
    apiClient.get<AnalyticsResponse>('/client/analytics/leads', { params: { from, to } }).then(r => r.data),

  getDeals: () =>
    apiClient.get<DealPipelineReport>('/client/analytics/deals').then(r => r.data),

  getCustomers: (from: string, to: string) =>
    apiClient.get<AnalyticsResponse>('/client/analytics/customers', { params: { from, to } }).then(r => r.data),
}
