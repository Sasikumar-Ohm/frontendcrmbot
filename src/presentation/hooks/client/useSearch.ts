import { useQuery } from '@tanstack/react-query'
import { customerService } from '@/infrastructure/http/client/customerService'
import { leadService } from '@/infrastructure/http/client/leadService'
import { dealService } from '@/infrastructure/http/client/dealService'
import { teamService } from '@/infrastructure/http/client/teamService'
import { companyService } from '@/infrastructure/http/client/companyService'

export function useCustomerSearch(q: string) {
  return useQuery({
    queryKey: ['customer-search', q],
    queryFn: () => customerService.search(q),
    staleTime: 30_000,
  })
}

export function useLeadSearch(q: string) {
  return useQuery({
    queryKey: ['lead-search', q],
    queryFn: () => leadService.search(q),
    staleTime: 30_000,
  })
}

export function useDealSearch(q: string) {
  return useQuery({
    queryKey: ['deal-search', q],
    queryFn: () => dealService.search(q),
    staleTime: 30_000,
  })
}

export function useTeamSearch(q: string) {
  return useQuery({
    queryKey: ['team-search', q],
    queryFn: () => teamService.search(q),
    staleTime: 30_000,
  })
}

export function useCompanySearch(q: string) {
  return useQuery({
    queryKey: ['company-search', q],
    queryFn: () => companyService.search(q),
    staleTime: 30_000,
  })
}
