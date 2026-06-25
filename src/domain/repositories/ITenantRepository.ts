import type { Tenant } from '@/domain/entities/Tenant'
import type { Page, CreateClientFormData } from '@/shared/types'

export interface ITenantRepository {
  findAll(params: { page?: number; size?: number }): Promise<Page<Tenant>>
  create(data: CreateClientFormData): Promise<Tenant>
  update(id: string, data: Partial<Tenant>): Promise<Tenant>
  delete(id: string): Promise<void>
}
