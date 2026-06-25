import { customerService } from '@/infrastructure/http/client/customerService'
import { downloadBlob } from '@/shared/lib/utils'

export async function getCustomersUseCase(page: number, size: number) {
  return customerService.getAll({ page, size })
}

export async function getCustomerDetailUseCase(id: string) {
  if (!id) throw new Error('Customer ID is required')
  return customerService.getById(id)
}

export async function optOutCustomerUseCase(id: string) {
  if (!id) throw new Error('Customer ID is required')
  return customerService.optOut(id)
}

export async function exportCustomersUseCase() {
  const blob = await customerService.exportCsv()
  downloadBlob(blob, `customers-${new Date().toISOString().slice(0, 10)}.csv`)
}

export const updateCustomerNameUseCase = (id: string, name: string)                                => customerService.updateName(id, name)
export const getCustomerNotesUseCase   = (customerId: string)                                    => customerService.getNotes(customerId)
export const addCustomerNoteUseCase    = (customerId: string, content: string)                   => customerService.addNote(customerId, content)
export const updateCustomerNoteUseCase = (customerId: string, noteId: string, content: string)   => customerService.updateNote(customerId, noteId, content)
export const deleteCustomerNoteUseCase = (customerId: string, noteId: string)                    => customerService.deleteNote(customerId, noteId)
export const getCustomerTimelineUseCase = (customerId: string, page?: number)                    => customerService.getTimeline(customerId, page)
