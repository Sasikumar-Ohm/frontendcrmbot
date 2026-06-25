import { useQuery, useMutation } from '@tanstack/react-query'
import { aiService, type EmailGenerationRequest } from '@/infrastructure/http/client/aiService'

export function useLeadScore(id: string, enabled = false) {
  return useQuery({
    queryKey: ['lead-score', id],
    queryFn: () => aiService.scoreLead(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60_000,
  })
}

export function useFollowUpSuggestions(id: string, enabled = false) {
  return useQuery({
    queryKey: ['lead-followup', id],
    queryFn: () => aiService.followUpSuggestions(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60_000,
  })
}

export function useGenerateEmail() {
  return useMutation({
    mutationFn: (req: EmailGenerationRequest) => aiService.generateEmail(req),
  })
}

export function useAiChat() {
  return useMutation({
    mutationFn: (message: string) => aiService.chat(message),
  })
}
