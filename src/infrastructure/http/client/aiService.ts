import { apiClient } from '@/shared/lib/axios'

export interface LeadScoreResponse {
  score: number
  grade: string
  summary: string
  strengths: string[]
  weaknesses: string[]
}

export interface FollowUpSuggestion {
  action: string
  channel: string
  priority: string
  rationale: string
}

export interface FollowUpSuggestionsResponse {
  suggestions: FollowUpSuggestion[]
}

export interface EmailGenerationRequest {
  recipientName?: string
  recipientEmail?: string
  purpose?: string
  tone?: string
  context?: string
}

export interface EmailGenerationResponse {
  subject: string
  body: string
  preview: string
}

export interface ChatResponse {
  answer: string
  context?: Record<string, number>
}

export const aiService = {
  scoreLead: (id: string) =>
    apiClient.get<LeadScoreResponse>(`/ai/leads/${id}/score`).then(r => r.data),

  followUpSuggestions: (id: string) =>
    apiClient.get<FollowUpSuggestionsResponse>(`/ai/leads/${id}/followup-suggestions`).then(r => r.data),

  generateEmail: (req: EmailGenerationRequest) =>
    apiClient.post<EmailGenerationResponse>('/ai/email/generate', req).then(r => r.data),

  chat: (message: string) =>
    apiClient.post<ChatResponse>('/ai/chat', { message }).then(r => r.data),
}
