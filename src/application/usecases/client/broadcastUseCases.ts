import { broadcastService } from '@/infrastructure/http/client/broadcastService'
import type { BroadcastFormData } from '@/shared/types'

export async function getBroadcastsUseCase() {
  return broadcastService.getAll()
}

export async function createBroadcastUseCase(data: BroadcastFormData) {
  if (!data.title?.trim()) throw new Error('Broadcast title is required')
  if (!data.message?.trim()) throw new Error('Message is required')
  if (!data.targetSegment) throw new Error('Target segment is required')
  return broadcastService.create(data)
}

export async function sendBroadcastUseCase(id: string) {
  if (!id) throw new Error('Broadcast ID is required')
  return broadcastService.send(id)
}
