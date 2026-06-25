import { useEffect } from 'react'
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { removeToast, type Toast, type ToastType } from '@/infrastructure/store/slices/uiSlice'
import { cn } from '@/shared/lib/utils'

const config: Record<ToastType, { icon: React.ReactNode; bg: string; border: string; text: string; iconColor: string }> = {
  success: {
    icon: <CheckCircle2 className="h-5 w-5" />,
    bg: 'bg-white',
    border: 'border-l-4 border-l-brand-500',
    text: 'text-slate-800',
    iconColor: 'text-brand-500',
  },
  error: {
    icon: <AlertCircle className="h-5 w-5" />,
    bg: 'bg-white',
    border: 'border-l-4 border-l-red-500',
    text: 'text-slate-800',
    iconColor: 'text-red-500',
  },
  info: {
    icon: <Info className="h-5 w-5" />,
    bg: 'bg-white',
    border: 'border-l-4 border-l-brand-500',
    text: 'text-slate-800',
    iconColor: 'text-brand-500',
  },
  warning: {
    icon: <AlertTriangle className="h-5 w-5" />,
    bg: 'bg-white',
    border: 'border-l-4 border-l-yellow-500',
    text: 'text-slate-800',
    iconColor: 'text-yellow-500',
  },
}

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch()
  const { icon, bg, border, text, iconColor } = config[toast.type]

  useEffect(() => {
    const timer = setTimeout(() => dispatch(removeToast(toast.id)), 4000)
    return () => clearTimeout(timer)
  }, [toast.id, dispatch])

  return (
    <div className={cn(
      'flex items-start gap-3 w-80 rounded-xl shadow-lg p-4 animate-slide-in-right',
      bg, border, text,
      'ring-1 ring-slate-200'
    )}>
      <span className={cn('mt-0.5 shrink-0', iconColor)}>{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.message && <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{toast.message}</p>}
      </div>
      <button
        onClick={() => dispatch(removeToast(toast.id))}
        className="shrink-0 text-slate-400 hover:text-slate-600 transition-colors ml-1"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export function ToastContainer() {
  const toasts = useAppSelector(s => s.ui.toasts)

  return (
    <div className="fixed top-4 right-4 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div key={t.id} className="pointer-events-auto">
          <ToastItem toast={t} />
        </div>
      ))}
    </div>
  )
}
