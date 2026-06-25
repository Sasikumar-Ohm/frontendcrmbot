import { emailCampaignService } from '@/infrastructure/http/client/emailCampaignService'
import type { EmailCampaignRequest } from '@/shared/types'

export const getEmailCampaignsUseCase  = (params?: { page?: number })               => emailCampaignService.list(params)
export const getEmailCampaignUseCase   = (id: string)                               => emailCampaignService.get(id)
export const createEmailCampaignUseCase = (data: EmailCampaignRequest)              => emailCampaignService.create(data)
export const updateEmailCampaignUseCase = (id: string, data: EmailCampaignRequest)  => emailCampaignService.update(id, data)
export const sendEmailCampaignUseCase   = (id: string, emails?: string[])           => emailCampaignService.sendNow(id, emails)
export const cancelEmailCampaignUseCase = (id: string)                              => emailCampaignService.cancel(id)
export const deleteEmailCampaignUseCase = (id: string)                              => emailCampaignService.delete(id)
