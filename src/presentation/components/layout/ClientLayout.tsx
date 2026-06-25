import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard, ShoppingCart, Package, Users, QrCode,
  Megaphone, BarChart2, Settings, LogOut, Bell, Menu, X, Users2,
  Kanban, CheckSquare, Mail, UsersRound, Lock, Building2, Tag, Phone, FileText, Sparkles,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { toggleSidebar } from '@/infrastructure/store/slices/uiSlice'
import { useLogout } from '@/presentation/hooks/useAuth'
import { useWebSocket } from '@/presentation/hooks/useWebSocket'
import { useUnreadCount } from '@/presentation/hooks/client/useNotifications'
import { settingsService } from '@/infrastructure/http/client/settingsService'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/shared/lib/utils'
import { AiChatWidget } from '@/presentation/components/client/AiChatWidget'

const PLAN_RANK: Record<string, number> = { BASIC: 0, PRO: 1, ENTERPRISE: 2 }

const NAV_ITEMS = [
  { to: '/dashboard',                 icon: LayoutDashboard, label: 'Dashboard',       end: true                  },
  { to: '/dashboard/leads',           icon: Users2,          label: 'Leads',           requiredPlan: 'PRO'        },
  { to: '/dashboard/customers',       icon: Users,           label: 'Customers',       requiredPlan: 'PRO'        },
  { to: '/dashboard/deals',           icon: Kanban,          label: 'Deals',           requiredPlan: 'PRO'        },
  { to: '/dashboard/tasks',           icon: CheckSquare,     label: 'Tasks',           requiredPlan: 'PRO'        },
  { to: '/dashboard/quotations',      icon: FileText,        label: 'Quotations',      requiredPlan: 'PRO'        },
  { to: '/dashboard/orders',          icon: ShoppingCart,    label: 'Orders',          badge: true                },
  { to: '/dashboard/tickets',         icon: Tag,             label: 'Tickets',         requiredPlan: 'PRO'        },
  { to: '/dashboard/products',        icon: Package,         label: 'Products'                                    },
  { to: '/dashboard/companies',       icon: Building2,       label: 'Companies'                                   },
  { to: '/dashboard/analytics',       icon: BarChart2,       label: 'Analytics'                                   },
  { to: '/dashboard/broadcasts',      icon: Megaphone,       label: 'Broadcasts',      requiredPlan: 'PRO'        },
  { to: '/dashboard/email-campaigns', icon: Mail,            label: 'Email Campaigns', requiredPlan: 'ENTERPRISE' },
  { to: '/dashboard/call-logs',       icon: Phone,           label: 'Call Logs',       requiredPlan: 'PRO'        },
  { to: '/dashboard/team',            icon: UsersRound,      label: 'Team',            requiredPlan: 'PRO'        },
  { to: '/dashboard/qrcodes',         icon: QrCode,          label: 'QR Codes',        requiredPlan: 'PRO'        },
  { to: '/dashboard/notifications',   icon: Bell,            label: 'Notifications'                               },
  { to: '/dashboard/settings',        icon: Settings,        label: 'Settings',        requiredPlan: 'PRO'        },
]

function NavItem({ item, collapsed, plan }: { item: typeof NAV_ITEMS[0]; collapsed: boolean; plan: string }) {
  const pendingCount = useAppSelector(s => s.ui.pendingOrdersCount)
  const isLocked = !!item.requiredPlan && PLAN_RANK[plan] < PLAN_RANK[item.requiredPlan]

  if (collapsed) {
    return (
      <NavLink to={item.to} end={item.end} title={item.label}
        className={({ isActive }) => cn(
          'flex items-center justify-center rounded-xl p-2.5 transition-all',
          isActive ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
        )}>
        <item.icon className="h-5 w-5" />
      </NavLink>
    )
  }

  return (
    <NavLink to={item.to} end={item.end}
      className={({ isActive }) => cn(
        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all group',
        isActive ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
      )}>
      {({ isActive }) => (
        <>
          <item.icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-white' : 'text-white/50 group-hover:text-white')} />
          <span className="flex-1">{item.label}</span>
          {isLocked && <Lock className="h-3 w-3 text-white/40 shrink-0" />}
          {item.badge && pendingCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-yellow-400 px-1.5 text-xs font-bold text-yellow-900">
              {pendingCount > 99 ? '99+' : pendingCount}
            </span>
          )}
        </>
      )}
    </NavLink>
  )
}

export function ClientLayout() {
  const dispatch    = useAppDispatch()
  const collapsed   = useAppSelector(s => s.ui.sidebarCollapsed)
  const { email }   = useAppSelector(s => s.auth)
  const [showAiChat, setShowAiChat] = useState(false)
  const handleLogout = useLogout()

  useWebSocket()

  const { data: settings } = useQuery({ queryKey: ['settings'], queryFn: settingsService.get })
  const plan = (settings?.plan ?? 'BASIC').toUpperCase()

  const initials      = email ? email.slice(0, 2).toUpperCase() : 'BC'
  const businessName  = email?.split('@')[1]?.split('.')[0] ?? 'My Store'
  const displayName   = businessName.charAt(0).toUpperCase() + businessName.slice(1)
  const { data: unreadCount } = useUnreadCount()
  const navigate = useNavigate()

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Sidebar — matches login's left blue panel */}
      <aside className={cn(
        'hidden md:flex flex-col bg-gradient-to-b from-brand-500 to-brand-700 transition-all duration-300 shrink-0',
        collapsed ? 'w-16' : 'w-64'
      )}>
        {/* Logo */}
        <div className={cn(
          'flex items-center gap-3 px-4 py-5 border-b border-white/10',
          collapsed && 'justify-center'
        )}>
          {collapsed ? (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white overflow-hidden p-0.5">
              <img src="/ohmailogo.png" alt="Ohmai" className="h-full w-full object-contain" />
            </div>
          ) : (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white overflow-hidden p-0.5">
                <img src="/ohmailogo.png" alt="Ohmai" className="h-full w-full object-contain" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white leading-tight">OhmaiCart</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-xs text-brand-100 truncate capitalize">{displayName}</p>
                  <span className={cn(
                    'shrink-0 text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none',
                    plan === 'ENTERPRISE' ? 'bg-yellow-400 text-yellow-900' :
                    plan === 'PRO'        ? 'bg-emerald-400 text-emerald-900' :
                                           'bg-white/20 text-white'
                  )}>
                    {plan}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV_ITEMS.map(item => <NavItem key={item.to} item={item} collapsed={collapsed} plan={plan} />)}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button onClick={handleLogout}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/70 transition-all hover:bg-white/10 hover:text-white',
              collapsed && 'justify-center'
            )}>
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center justify-between border-b border-slate-100 bg-white px-4 shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => dispatch(toggleSidebar())}
              className="hidden md:flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
              {collapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
            </button>
            <div className="flex items-center gap-2 md:hidden">
              <img src="/ohmailogo.png" alt="OhmaiCart" className="h-7 object-contain" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/dashboard/notifications')}
              className="relative flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition-colors">
              <Bell className="h-4 w-4" />
              {!!unreadCount && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white leading-none">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </button>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
              {initials}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-slate-50/50">
          <div className="animate-fade-in"><Outlet /></div>
        </main>

        {/* AI floating button */}
        <button
          onClick={() => setShowAiChat(o => !o)}
          className="fixed bottom-6 right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-purple-600 text-white shadow-lg hover:bg-purple-700 transition-colors"
          title="AI Assistant">
          <Sparkles className="h-5 w-5" />
        </button>
        {showAiChat && <AiChatWidget onClose={() => setShowAiChat(false)} />}

        {/* Mobile bottom nav */}
        <nav className="md:hidden flex border-t border-slate-100 bg-white">
          {NAV_ITEMS.slice(0, 5).map(item => (
            <NavLink key={item.to} to={item.to} end={item.end}
              className={({ isActive }) => cn(
                'flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium transition-colors',
                isActive ? 'text-brand-500' : 'text-slate-400'
              )}>
              {({ isActive }) => (
                <>
                  <item.icon className={cn('h-5 w-5', isActive && 'text-brand-500')} />
                  <span className="text-[10px]">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
