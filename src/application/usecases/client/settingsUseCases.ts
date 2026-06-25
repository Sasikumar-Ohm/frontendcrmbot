import { settingsService } from '@/infrastructure/http/client/settingsService'
import type { ClientSettings } from '@/shared/types'

export async function getSettingsUseCase() {
  return settingsService.get()
}

export async function updateSettingsUseCase(data: Partial<ClientSettings>) {
  // Strip empty token — blank means "keep existing"
  const payload = { ...data }
  if ('whatsappAccessToken' in payload && !payload.whatsappAccessToken?.trim()) {
    delete payload.whatsappAccessToken
  }
  return settingsService.update(payload)
}
