import { NavLink, Outlet } from 'react-router-dom'
import { LayoutDashboard, Building2, Activity, Settings, LogOut, Shield, Menu, X } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { toggleSidebar } from '@/infrastructure/store/slices/uiSlice'
import { useLogout } from '@/presentation/hooks/useAuth'
import { cn } from '@/shared/lib/utils'

const NAV_ITEMS = [
  { to: '/admin/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/clients',    icon: Building2,        label: 'Clients'   },
  { to: '/admin/bot-health', icon: Activity,         label: 'Bot Health'},
  { to: '/admin/settings',   icon: Settings,         label: 'Settings'  },
]

export function AdminLayout() {
  const dispatch     = useAppDispatch()
  const collapsed    = useAppSelector(s => s.ui.sidebarCollapsed)
  const handleLogout = useLogout()

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Sidebar */}
      <aside className={cn(
        'hidden md:flex flex-col bg-gradient-to-b from-brand-500 to-brand-700 transition-all duration-300 shrink-0',
        collapsed ? 'w-16' : 'w-64'
      )}>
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
                <div className="flex items-center gap-1 mt-0.5">
                  <Shield className="h-3 w-3 text-yellow-300" />
                  <p className="text-xs text-yellow-300 font-medium">Super Admin</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
          {NAV_ITEMS.map(item => (
            collapsed ? (
              <NavLink key={item.to} to={item.to} title={item.label}
                className={({ isActive }) => cn(
                  'flex items-center justify-center rounded-xl p-2.5 transition-all',
                  isActive ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
                )}>
                <item.icon className="h-5 w-5" />
              </NavLink>
            ) : (
              <NavLink key={item.to} to={item.to}
                className={({ isActive }) => cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                  isActive ? 'bg-white/20 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
                )}>
                {({ isActive }) => (
                  <>
                    <item.icon className={cn('h-4 w-4 shrink-0', isActive ? 'text-white' : 'text-white/50')} />
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          ))}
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
              className="hidden md:flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition-colors">
              {collapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
            </button>
            <div className="flex items-center gap-2 md:hidden">
              <img src="/ohmailogo.png" alt="OhmaiCart" className="h-7 object-contain" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-yellow-50 px-3 py-1">
              <Shield className="h-3.5 w-3.5 text-yellow-500" />
              <span className="text-xs font-semibold text-yellow-700">Super Admin</span>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">SA</div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-slate-50/50">
          <div className="animate-fade-in"><Outlet /></div>
        </main>

        <nav className="md:hidden flex border-t border-slate-100 bg-white">
          {NAV_ITEMS.map(item => (
            <NavLink key={item.to} to={item.to}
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
