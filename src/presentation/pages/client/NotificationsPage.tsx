import { useState } from 'react'
import { Bell, ShoppingCart, CreditCard, RefreshCw, Megaphone, CheckCheck, Check, UserPlus, UserCheck, Trophy, TrendingDown, Tag, ClipboardCheck, Clock, AlertTriangle } from 'lucide-react'
import { useNotifications, useMarkRead } from '@/presentation/hooks/client/useNotifications'
import { Pagination } from '@/presentation/components/ui/Pagination'
import { TableSkeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { Switch } from '@/presentation/components/ui/Switch'
import { cn } from '@/shared/lib/utils'
import type { NotificationType } from '@/infrastructure/http/client/notificationService'

const TYPE_CONFIG: Record<NotificationType, {
  icon: React.ReactNode
  bg: string
  iconColor: string
  badge: string
  badgeColor: string
}> = {
  NEW_ORDER: {
    icon: <ShoppingCart className="h-4 w-4" />,
    bg: 'bg-brand-50',
    iconColor: 'text-brand-500',
    badge: 'New Order',
    badgeColor: 'bg-brand-50 text-brand-600 ring-1 ring-brand-200',
  },
  PAYMENT_CONFIRMED: {
    icon: <CreditCard className="h-4 w-4" />,
    bg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    badge: 'Payment',
    badgeColor: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  },
  ORDER_STATUS_CHANGED: {
    icon: <RefreshCw className="h-4 w-4" />,
    bg: 'bg-purple-50',
    iconColor: 'text-purple-600',
    badge: 'Status Update',
    badgeColor: 'bg-purple-50 text-purple-700 ring-1 ring-purple-200',
  },
  BROADCAST_DONE: {
    icon: <Megaphone className="h-4 w-4" />,
    bg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    badge: 'Broadcast',
    badgeColor: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  },
  NEW_LEAD: {
    icon: <UserPlus className="h-4 w-4" />,
    bg: 'bg-blue-50',
    iconColor: 'text-blue-500',
    badge: 'New Lead',
    badgeColor: 'bg-blue-50 text-blue-600 ring-1 ring-blue-200',
  },
  LEAD_ASSIGNED: {
    icon: <UserCheck className="h-4 w-4" />,
    bg: 'bg-indigo-50',
    iconColor: 'text-indigo-500',
    badge: 'Lead Assigned',
    badgeColor: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200',
  },
  DEAL_WON: {
    icon: <Trophy className="h-4 w-4" />,
    bg: 'bg-green-50',
    iconColor: 'text-green-600',
    badge: 'Deal Won',
    badgeColor: 'bg-green-50 text-green-700 ring-1 ring-green-200',
  },
  DEAL_LOST: {
    icon: <TrendingDown className="h-4 w-4" />,
    bg: 'bg-red-50',
    iconColor: 'text-red-500',
    badge: 'Deal Lost',
    badgeColor: 'bg-red-50 text-red-600 ring-1 ring-red-200',
  },
  TICKET_CREATED: {
    icon: <Tag className="h-4 w-4" />,
    bg: 'bg-orange-50',
    iconColor: 'text-orange-500',
    badge: 'Ticket',
    badgeColor: 'bg-orange-50 text-orange-600 ring-1 ring-orange-200',
  },
  TICKET_ASSIGNED: {
    icon: <ClipboardCheck className="h-4 w-4" />,
    bg: 'bg-blue-50',
    iconColor: 'text-blue-500',
    badge: 'Ticket Assigned',
    badgeColor: 'bg-blue-50 text-blue-600 ring-1 ring-blue-200',
  },
  TASK_DUE: {
    icon: <Clock className="h-4 w-4" />,
    bg: 'bg-yellow-50',
    iconColor: 'text-yellow-600',
    badge: 'Task Due',
    badgeColor: 'bg-yellow-50 text-yellow-700 ring-1 ring-yellow-200',
  },
  TICKET_OVERDUE: {
    icon: <AlertTriangle className="h-4 w-4" />,
    bg: 'bg-red-50',
    iconColor: 'text-red-500',
    badge: 'Overdue',
    badgeColor: 'bg-red-50 text-red-600 ring-1 ring-red-200',
  },
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins  = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days  = Math.floor(diff / 86_400_000)
  if (mins < 1)   return 'Just now'
  if (mins < 60)  return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days < 7)   return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export function NotificationsPage() {
  const [unreadOnly, setUnreadOnly] = useState(false)
  const { data, isLoading, page, setPage } = useNotifications(unreadOnly)
  const { mutate: markRead, isPending: marking, variables: markingId } = useMarkRead()

  const notifications = data?.content ?? []

  return (
    <div className="p-6 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-400 mt-0.5">
            {data ? `${data.totalElements} notification${data.totalElements !== 1 ? 's' : ''}` : ''}
          </p>
        </div>
        <Switch
          checked={unreadOnly}
          onCheckedChange={v => { setUnreadOnly(v); setPage(0) }}
          label="Unread only"
        />
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={6} cols={1} />
        ) : !notifications.length ? (
          <EmptyState
            icon={<Bell className="h-10 w-10" />}
            title={unreadOnly ? 'No unread notifications' : 'No notifications yet'}
            message={unreadOnly ? 'You\'re all caught up!' : 'Notifications about orders and payments will appear here'}
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {notifications.map(n => {
              const cfg = TYPE_CONFIG[n.type] ?? TYPE_CONFIG['NEW_ORDER']
              const isMarkingThis = marking && markingId === n.id
              return (
                <li
                  key={n.id}
                  className={cn(
                    'flex items-start gap-4 px-5 py-4 transition-colors hover:bg-slate-50/60',
                    !n.isRead && 'bg-brand-50/40 border-l-4 border-l-brand-500'
                  )}
                >
                  {/* Icon */}
                  <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl mt-0.5', cfg.bg, cfg.iconColor)}>
                    {cfg.icon}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold', cfg.badgeColor)}>
                        {cfg.badge}
                      </span>
                      {!n.isRead && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-bold text-white">
                          NEW
                        </span>
                      )}
                    </div>
                    <p className={cn('text-sm mt-1.5 leading-snug', n.isRead ? 'text-slate-500' : 'text-slate-900 font-semibold')}>
                      {n.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{n.body}</p>
                    <p className="text-[11px] text-slate-400 mt-1.5 font-medium">{timeAgo(n.createdAt)}</p>
                  </div>

                  {/* Mark read / read indicator */}
                  <div className="shrink-0 mt-0.5">
                    {!n.isRead ? (
                      <button
                        onClick={() => markRead(n.id)}
                        disabled={isMarkingThis}
                        title="Mark as read"
                        className="flex items-center gap-1.5 rounded-lg border border-brand-200 bg-white px-2.5 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-500 hover:text-white hover:border-brand-500 transition-all disabled:opacity-40"
                      >
                        {isMarkingThis
                          ? <RefreshCw className="h-3 w-3 animate-spin" />
                          : <Check className="h-3 w-3" />
                        }
                        {!isMarkingThis && 'Mark read'}
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-500">
                        <CheckCheck className="h-4 w-4" />
                        <span className="text-[11px] font-medium">Read</span>
                      </div>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        {data && data.totalPages > 1 && (
          <div className="border-t border-slate-100 px-4">
            <Pagination
              page={page}
              totalPages={data.totalPages}
              totalElements={data.totalElements}
              size={data.size}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </div>
  )
}
