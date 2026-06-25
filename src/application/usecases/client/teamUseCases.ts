import { teamService } from '@/infrastructure/http/client/teamService'

export const getTeamUseCase        = ()                                                         => teamService.list()
export const inviteTeamMemberUseCase = (data: { email: string; name?: string; teamRole: string }) => teamService.invite(data)
export const updateTeamRoleUseCase = (id: string, teamRole: string)                             => teamService.updateRole(id, teamRole)
export const deactivateTeamMemberUseCase = (id: string)                                         => teamService.deactivate(id)
export const reactivateTeamMemberUseCase = (id: string)                                         => teamService.reactivate(id)
export const removeTeamMemberUseCase = (id: string)                                             => teamService.remove(id)
export const resendInviteUseCase   = (id: string)                                               => teamService.resendInvite(id)
export const acceptInviteUseCase   = (token: string, name: string, password: string)            => teamService.acceptInvite(token, name, password)
