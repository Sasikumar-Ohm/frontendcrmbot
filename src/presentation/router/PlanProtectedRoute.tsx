import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'
import { settingsService } from '@/infrastructure/http/client/settingsService'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { showUpgradeModal } from '@/infrastructure/store/slices/uiSlice'

const PLAN_RANK: Record<string, number> = { BASIC: 0, PRO: 1, ENTERPRISE: 2 }

const PLAN_LABEL: Record<string, string> = { PRO: 'Pro', ENTERPRISE: 'Enterprise' }

export function PlanProtectedRoute({
  children,
  requiredPlan,
}: {
  children: React.ReactNode
  requiredPlan: 'PRO' | 'ENTERPRISE'
}) {
  const dispatch = useAppDispatch()
  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsService.get,
  })

  const plan = (settings?.plan ?? 'BASIC').toUpperCase()
  const blocked = !isLoading && PLAN_RANK[plan] < PLAN_RANK[requiredPlan]

  useEffect(() => {
    if (blocked) {
      dispatch(showUpgradeModal(
        `This feature requires the ${PLAN_LABEL[requiredPlan]} plan. Upgrade to unlock it.`
      ))
    }
  }, [blocked, requiredPlan, dispatch])

  if (isLoading) return null
  if (blocked) return <Navigate to="/dashboard" replace />

  return <>{children}</>
}
