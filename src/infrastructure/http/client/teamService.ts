import axios from 'axios'
import { apiClient, BASE_URL } from '@/shared/lib/axios'
import type { TeamMemberResponse } from '@/shared/types'

export const teamService = {
  list: () =>
    apiClient.get<TeamMemberResponse[]>('/client/team').then(r => r.data),

  invite: (data: { email: string; name?: string; teamRole: string }) =>
    apiClient.post<TeamMemberResponse>('/client/team/invite', data).then(r => r.data),

  updateRole: (id: string, teamRole: string) =>
    apiClient.patch<TeamMemberResponse>(`/client/team/${id}/role`, { teamRole }).then(r => r.data),

  deactivate: (id: string) =>
    apiClient.patch<TeamMemberResponse>(`/client/team/${id}/deactivate`).then(r => r.data),

  reactivate: (id: string) =>
    apiClient.patch<TeamMemberResponse>(`/client/team/${id}/reactivate`).then(r => r.data),

  remove: (id: string) =>
    apiClient.delete(`/client/team/${id}`),

  resendInvite: (id: string) =>
    apiClient.post(`/client/team/${id}/resend-invite`).then(r => r.data),

  acceptInvite: (token: string, name: string, password: string) =>
    axios.post(`${BASE_URL}/public/team/accept-invite`, { token, name, password }).then(r => r.data),

  search: (q: string) =>
    apiClient.get<TeamMemberResponse[]>('/client/team/search', { params: { q } }).then(r => r.data),
}
