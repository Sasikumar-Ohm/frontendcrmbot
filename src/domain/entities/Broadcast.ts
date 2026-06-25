import type { BroadcastStatus, TargetSegment } from '@/shared/types'

export interface Broadcast {
  id: string
  title: string
  message: string
  targetSegment: TargetSegment
  status: BroadcastStatus
  sentCount: number
  createdAt: string
}
