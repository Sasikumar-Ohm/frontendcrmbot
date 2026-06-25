import { useRef } from 'react'
import { Upload, Trash2, FileText, Download } from 'lucide-react'
import { Button } from '@/presentation/components/ui/Button'
import {
  useDocumentsByCustomer, useDocumentsByLead,
  useDocumentsByDeal, useDocumentsByTicket,
  useUploadDocument, useDeleteDocument,
} from '@/presentation/hooks/client/useDocuments'
import { formatDateShort } from '@/shared/lib/utils'
import type { DocumentResponse } from '@/shared/types'

type EntityType = 'customer' | 'lead' | 'deal' | 'ticket'

interface Props {
  entityType: EntityType
  entityId: string
}

function useEntityDocuments(entityType: EntityType, entityId: string) {
  const customer = useDocumentsByCustomer(entityType === 'customer' ? entityId : '')
  const lead     = useDocumentsByLead(entityType === 'lead' ? entityId : '')
  const deal     = useDocumentsByDeal(entityType === 'deal' ? entityId : '')
  const ticket   = useDocumentsByTicket(entityType === 'ticket' ? entityId : '')
  if (entityType === 'customer') return customer
  if (entityType === 'lead')     return lead
  if (entityType === 'deal')     return deal
  return ticket
}

function formatBytes(bytes?: number) {
  if (!bytes) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function DocumentsPanel({ entityType, entityId }: Props) {
  const { data: docs, isLoading } = useEntityDocuments(entityType, entityId)
  const { mutate: upload, isPending: uploading } = useUploadDocument({ [`${entityType}Id`]: entityId } as any)
  const { mutate: remove } = useDeleteDocument()
  const inputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-700">Documents</p>
        <Button size="sm" variant="outline" loading={uploading} onClick={() => inputRef.current?.click()}>
          <Upload className="h-3.5 w-3.5" />Upload
        </Button>
        <input ref={inputRef} type="file" className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = '' }} />
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1,2].map(i => <div key={i} className="h-10 rounded-lg bg-slate-100 animate-pulse" />)}
        </div>
      ) : !docs?.length ? (
        <div className="flex flex-col items-center gap-2 py-6 text-center rounded-xl border border-dashed border-slate-200">
          <FileText className="h-6 w-6 text-slate-300" />
          <p className="text-xs text-slate-400">No documents uploaded</p>
        </div>
      ) : (
        <div className="space-y-1.5">
          {docs.map((doc: DocumentResponse) => (
            <div key={doc.id} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
              <FileText className="h-4 w-4 shrink-0 text-slate-400" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-800 truncate">{doc.name}</p>
                <p className="text-xs text-slate-400">{formatBytes(doc.sizeBytes)} · {formatDateShort(doc.createdAt)}</p>
              </div>
              <a href={doc.url} target="_blank" rel="noreferrer"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white hover:text-brand-500 transition-colors">
                <Download className="h-3.5 w-3.5" />
              </a>
              <button onClick={() => remove(doc.id)}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
