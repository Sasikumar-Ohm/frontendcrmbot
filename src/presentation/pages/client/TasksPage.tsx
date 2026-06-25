import { useState } from 'react'
import { Plus, CheckSquare, Phone, Mail, Users2, Calendar, MonitorPlay, CheckCircle2, PlayCircle, Pencil, Trash2 } from 'lucide-react'
import {
  useTasks, useTaskSummary, useCreateTask, useUpdateTask,
  useStartTask, useCompleteTask, useDeleteTask,
} from '@/presentation/hooks/client/useTasks'
import { useCustomerSearch, useDealSearch, useLeadSearch, useTeamSearch } from '@/presentation/hooks/client/useSearch'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'
import { Modal } from '@/presentation/components/ui/Modal'
import { Pagination } from '@/presentation/components/ui/Pagination'
import { TableSkeleton, CardSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { SearchableSelect } from '@/presentation/components/ui/SearchableSelect'
import { formatDateShort } from '@/shared/lib/utils'
import type { CrmTaskResponse, TaskRequest } from '@/shared/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const TABS = ['ALL', 'PENDING', 'IN_PROGRESS', 'COMPLETED'] as const
type TabValue = typeof TABS[number]

const TYPE_OPTIONS = [
  { value: 'TASK',      label: 'Task'      },
  { value: 'CALL',      label: 'Call'      },
  { value: 'EMAIL',     label: 'Email'     },
  { value: 'FOLLOW_UP', label: 'Follow Up' },
  { value: 'MEETING',   label: 'Meeting'   },
  { value: 'DEMO',      label: 'Demo'      },
]

const PRIORITY_OPTIONS = [
  { value: 'LOW',    label: 'Low'    },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH',   label: 'High'   },
]

const priorityVariant = (p: string): 'red' | 'yellow' | 'grey' =>
  ({ HIGH: 'red', MEDIUM: 'yellow', LOW: 'grey' } as Record<string, 'red' | 'yellow' | 'grey'>)[p] ?? 'grey'

const statusVariant = (s: string): 'yellow' | 'blue' | 'green' | 'red' | 'grey' =>
  ({ PENDING: 'yellow', IN_PROGRESS: 'blue', COMPLETED: 'green', CANCELLED: 'red' } as Record<string, any>)[s] ?? 'grey'

function typeIcon(type: string) {
  const cls = 'h-4 w-4'
  switch (type) {
    case 'CALL':      return <Phone       className={cls} />
    case 'EMAIL':     return <Mail        className={cls} />
    case 'FOLLOW_UP': return <Users2      className={cls} />
    case 'MEETING':   return <Calendar    className={cls} />
    case 'DEMO':      return <MonitorPlay className={cls} />
    default:          return <CheckSquare className={cls} />
  }
}

const EMPTY_FORM: TaskRequest = {
  title: '', description: '', type: 'TASK', priority: 'MEDIUM',
  assignedTo: '', customerId: '', dealId: '', leadId: '', dueAt: '',
}

// ─── Task Form Modal ──────────────────────────────────────────────────────────

function TaskFormModal({ initial, onClose }: { initial?: CrmTaskResponse; onClose: () => void }) {
  const { mutate: create, isPending: creating } = useCreateTask()
  const { mutate: update, isPending: updating } = useUpdateTask()
  const [form, setForm] = useState<TaskRequest>(
    initial
      ? {
          title: initial.title, description: initial.description ?? '',
          type: initial.type, priority: initial.priority,
          assignedTo: initial.assignedTo ?? '', customerId: initial.customerId ?? '',
          dealId: initial.dealId ?? '', leadId: initial.leadId ?? '',
          dueAt: initial.dueAt?.slice(0, 16) ?? '',
        }
      : EMPTY_FORM
  )

  const [customerName, setCustomerName] = useState('')
  const [dealName, setDealName] = useState('')
  const [leadName, setLeadName] = useState('')
  const [assignedToName, setAssignedToName] = useState(initial?.assignedTo ?? '')

  const [customerQuery, setCustomerQuery] = useState('')
  const [dealQuery, setDealQuery] = useState('')
  const [leadQuery, setLeadQuery] = useState('')
  const [assignedToQuery, setAssignedToQuery] = useState('')

  const { data: customerItems, isFetching: customerLoading } = useCustomerSearch(customerQuery)
  const { data: dealItems, isFetching: dealLoading } = useDealSearch(dealQuery)
  const { data: leadItems, isFetching: leadLoading } = useLeadSearch(leadQuery)
  const { data: teamItems, isFetching: teamLoading } = useTeamSearch(assignedToQuery)

  const set = (key: keyof TaskRequest) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(p => ({ ...p, [key]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.title.trim()) return
    const payload: TaskRequest = {
      ...form,
      description: form.description || undefined,
      assignedTo: form.assignedTo || undefined,
      customerId: form.customerId || undefined,
      dealId: form.dealId || undefined,
      leadId: form.leadId || undefined,
      dueAt: form.dueAt || undefined,
    }
    if (initial) {
      update({ id: initial.id, data: payload }, { onSuccess: onClose })
    } else {
      create(payload, { onSuccess: onClose })
    }
  }

  return (
    <Modal open onClose={onClose} title={initial ? 'Edit Task' : 'New Task'} size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Title *" value={form.title} onChange={set('title')} placeholder="Task title" />

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
          <textarea value={form.description ?? ''} onChange={set('description')} rows={2}
            placeholder="Optional description"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Select label="Type" value={form.type ?? 'TASK'}
            onChange={v => setForm(p => ({ ...p, type: v }))} options={TYPE_OPTIONS} />
          <Select label="Priority" value={form.priority ?? 'MEDIUM'}
            onChange={v => setForm(p => ({ ...p, priority: v }))} options={PRIORITY_OPTIONS} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <SearchableSelect
            label="Assigned To"
            placeholder="Search team members…"
            value={form.assignedTo ?? ''}
            displayValue={assignedToName}
            onSelect={(id, item) => {
              setForm(p => ({ ...p, assignedTo: id }))
              setAssignedToName(item.name ?? item.email)
            }}
            onClear={() => {
              setForm(p => ({ ...p, assignedTo: '' }))
              setAssignedToName('')
            }}
            onQueryChange={setAssignedToQuery}
            items={teamItems}
            isLoading={teamLoading}
            renderItem={item => ({ primary: item.name ?? item.email, secondary: item.teamRole })}
          />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Due Date & Time</label>
            <input type="datetime-local" value={form.dueAt ?? ''}
              onChange={e => setForm(p => ({ ...p, dueAt: e.target.value }))}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <SearchableSelect
            label="Customer"
            placeholder="Search customers…"
            value={form.customerId ?? ''}
            displayValue={customerName}
            onSelect={(id, item) => {
              setForm(p => ({ ...p, customerId: id }))
              setCustomerName(item.name || item.waId)
            }}
            onClear={() => {
              setForm(p => ({ ...p, customerId: '' }))
              setCustomerName('')
            }}
            onQueryChange={setCustomerQuery}
            items={customerItems}
            isLoading={customerLoading}
            renderItem={item => ({ primary: item.name || item.waId, secondary: item.phone })}
          />
          <SearchableSelect
            label="Deal"
            placeholder="Search deals…"
            value={form.dealId ?? ''}
            displayValue={dealName}
            onSelect={(id, item) => {
              setForm(p => ({ ...p, dealId: id }))
              setDealName(item.title)
            }}
            onClear={() => {
              setForm(p => ({ ...p, dealId: '' }))
              setDealName('')
            }}
            onQueryChange={setDealQuery}
            items={dealItems}
            isLoading={dealLoading}
            renderItem={item => ({ primary: item.title, secondary: item.stage })}
          />
          <SearchableSelect
            label="Lead"
            placeholder="Search leads…"
            value={form.leadId ?? ''}
            displayValue={leadName}
            onSelect={(id, item) => {
              setForm(p => ({ ...p, leadId: id }))
              setLeadName(item.name)
            }}
            onClear={() => {
              setForm(p => ({ ...p, leadId: '' }))
              setLeadName('')
            }}
            onQueryChange={setLeadQuery}
            items={leadItems}
            isLoading={leadLoading}
            renderItem={item => ({ primary: item.name, secondary: item.phone ?? item.email })}
          />
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={creating || updating}>
            {initial ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// ─── Delete Confirm ───────────────────────────────────────────────────────────

function DeleteTaskModal({ task, onClose }: { task: CrmTaskResponse; onClose: () => void }) {
  const { mutate, isPending } = useDeleteTask()
  return (
    <Modal open onClose={onClose} title="Delete Task" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-slate-600">Delete <strong>{task.title}</strong>? This cannot be undone.</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={isPending}
            onClick={() => mutate(task.id, { onSuccess: onClose })}>Delete</Button>
        </div>
      </div>
    </Modal>
  )
}

// ─── Tasks Page ───────────────────────────────────────────────────────────────

export function TasksPage() {
  const [activeTab, setActiveTab] = useState<TabValue>('ALL')
  const [page, setPage] = useState(0)
  const [showCreate, setShowCreate] = useState(false)
  const [editTask,   setEditTask]   = useState<CrmTaskResponse | null>(null)
  const [deleteTask, setDeleteTask] = useState<CrmTaskResponse | null>(null)

  const status = activeTab === 'ALL' ? undefined : activeTab
  const { data, isLoading } = useTasks({ status, page, size: 20 })
  const { data: summary } = useTaskSummary()
  const { mutate: start }    = useStartTask()
  const { mutate: complete } = useCompleteTask()

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Tasks</h1>
          <p className="text-sm text-slate-400 mt-0.5">Follow-ups and reminders</p>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="h-4 w-4" />New Task
        </Button>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {!summary ? (
          Array.from({ length: 4 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            {[
              { label: 'Pending',     value: summary.pending,    color: 'text-yellow-600', bg: 'bg-yellow-50' },
              { label: 'In Progress', value: summary.inProgress, color: 'text-brand-500',  bg: 'bg-brand-50'  },
              { label: 'Completed',   value: summary.completed,  color: 'text-emerald-600',bg: 'bg-emerald-50'},
              { label: 'Overdue',     value: summary.overdue,    color: 'text-red-600',    bg: 'bg-red-50'    },
            ].map(s => (
              <div key={s.label} className={`rounded-2xl border border-slate-100 shadow-sm p-4 ${s.bg}`}>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 bg-white rounded-t-2xl overflow-hidden">
        {TABS.map(t => (
          <button key={t} onClick={() => { setActiveTab(t); setPage(0) }}
            className={`px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === t
                ? 'text-brand-500 border-b-2 border-brand-500'
                : 'text-slate-500 hover:text-slate-700'
            }`}>
            {t.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-b-2xl rounded-tr-2xl border border-slate-100 shadow-sm overflow-hidden -mt-0">
        {isLoading ? <TableSkeleton rows={8} cols={7} /> : !data?.content?.length ? (
          <EmptyState icon={<CheckSquare className="h-10 w-10" />} title="No tasks found"
            message="Create a task to track follow-ups and reminders"
            action={{ label: 'New Task', onClick: () => setShowCreate(true) }} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b border-slate-100">
                  <tr>
                    {['Type', 'Title', 'Linked', 'Priority', 'Assigned', 'Due', 'Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold text-slate-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {data.content.map(task => (
                    <tr key={task.id}
                      className={`hover:bg-slate-50/60 transition-colors ${task.overdue && task.status !== 'COMPLETED' ? 'border-l-4 border-l-red-400' : ''}`}>
                      <td className="px-4 py-3.5">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                          {typeIcon(task.type)}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium text-slate-800">{task.title}</p>
                        {task.description && (
                          <p className="text-xs text-slate-400 truncate max-w-[160px]">{task.description}</p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {task.customerId && <Badge variant="blue">Customer</Badge>}
                        {task.dealId && <Badge variant="purple">Deal</Badge>}
                        {task.leadId && <Badge variant="grey">Lead</Badge>}
                        {!task.customerId && !task.dealId && !task.leadId && <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={priorityVariant(task.priority)}>{task.priority}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">{task.assignedTo || '—'}</td>
                      <td className="px-4 py-3.5 text-xs whitespace-nowrap">
                        {task.dueAt ? (
                          <span className={task.overdue && task.status !== 'COMPLETED' ? 'text-red-500 font-medium' : 'text-slate-500'}>
                            {formatDateShort(task.dueAt)}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={statusVariant(task.status)}>{task.status.replace('_', ' ')}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1">
                          {task.status === 'PENDING' && (
                            <button onClick={() => start(task.id)} title="Start"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-brand-50 hover:text-brand-500 transition-colors">
                              <PlayCircle className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {(task.status === 'PENDING' || task.status === 'IN_PROGRESS') && (
                            <button onClick={() => complete(task.id)} title="Complete"
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <button onClick={() => setEditTask(task)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors">
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => setDeleteTask(task)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 px-2">
              <Pagination page={data.number} totalPages={data.totalPages}
                totalElements={data.totalElements} size={data.size} onPageChange={setPage} />
            </div>
          </>
        )}
      </div>

      {showCreate && <TaskFormModal onClose={() => setShowCreate(false)} />}
      {editTask   && <TaskFormModal initial={editTask} onClose={() => setEditTask(null)} />}
      {deleteTask && <DeleteTaskModal task={deleteTask} onClose={() => setDeleteTask(null)} />}
    </div>
  )
}
