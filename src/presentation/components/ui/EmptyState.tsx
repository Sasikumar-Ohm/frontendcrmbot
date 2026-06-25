import { Button } from '@/presentation/components/ui/Button'

interface EmptyStateProps {
  icon: React.ReactNode
  title: string
  message: string
  action?: {
    label: string
    onClick: () => void
  }
}

export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="mb-4 rounded-2xl bg-slate-100 p-5 text-slate-400">
        <div className="h-10 w-10">{icon}</div>
      </div>
      <h3 className="text-base font-semibold text-slate-700 mb-1">{title}</h3>
      <p className="text-sm text-slate-400 max-w-xs leading-relaxed">{message}</p>
      {action && (
        <div className="mt-6">
          <Button onClick={action.onClick} size="md">
            {action.label}
          </Button>
        </div>
      )}
    </div>
  )
}
