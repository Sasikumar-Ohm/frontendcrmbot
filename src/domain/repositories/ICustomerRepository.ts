import type { Customer, CustomerDetail } from '@/domain/entities/Customer'
import type { Page } from '@/shared/types'

export interface ICustomerRepository {
  findAll(params: { page?: number; size?: number }): Promise<Page<Customer>>
  findById(id: string): Promise<CustomerDetail>
  optOut(id: string): Promise<void>
  exportCsv(): Promise<Blob>
}
