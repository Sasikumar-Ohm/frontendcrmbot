import { cn } from '@/shared/lib/utils'

type BadgeVariant = 'green' | 'yellow' | 'red' | 'blue' | 'purple' | 'grey' | 'gold' | 'orange'

interface BadgeProps {
  variant: BadgeVariant
  children: React.ReactNode
  className?: string
  dot?: boolean
}

const variantStyles: Record<BadgeVariant, string> = {
  green:  'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  yellow: 'bg-yellow-50 text-yellow-700 ring-1 ring-yellow-200',
  red:    'bg-red-50 text-red-700 ring-1 ring-red-200',
  blue:   'bg-brand-50 text-brand-500 ring-1 ring-brand-200',
  purple: 'bg-purple-50 text-purple-700 ring-1 ring-purple-200',
  grey:   'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  gold:   'bg-amber-50 text-amber-700 ring-1 ring-amber-200',
  orange: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200',
}

const dotStyles: Record<BadgeVariant, string> = {
  green:  'bg-emerald-500',
  yellow: 'bg-yellow-500',
  red:    'bg-red-500',
  blue:   'bg-brand-500',
  purple: 'bg-purple-500',
  grey:   'bg-slate-400',
  gold:   'bg-amber-500',
  orange: 'bg-orange-500',
}

export function Badge({ variant, children, className, dot }: BadgeProps) {
  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
      variantStyles[variant],
      className
    )}>
      {dot && <span className={cn('h-1.5 w-1.5 rounded-full', dotStyles[variant])} />}
      {children}
    </span>
  )
}
