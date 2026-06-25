import type { Broadcast } from '@/domain/entities/Broadcast'
import type { BroadcastFormData } from '@/shared/types'

export interface IBroadcastRepository {
  findAll(): Promise<Broadcast[]>
  create(data: BroadcastFormData): Promise<Broadcast>
  send(id: string): Promise<Broadcast>
}
