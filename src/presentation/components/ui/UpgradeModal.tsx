import { Zap, Check, X } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/infrastructure/store/hooks'
import { hideUpgradeModal } from '@/infrastructure/store/slices/uiSlice'
import { Modal } from './Modal'
import { Button } from './Button'

const PLAN_FEATURES: { feature: string; basic: string; pro: string; enterprise: string }[] = [
  { feature: 'Orders, Products, Customers', basic: 'yes', pro: 'yes',      enterprise: 'yes'       },
  { feature: 'Leads & Broadcasts',          basic: 'yes', pro: 'yes',      enterprise: 'yes'       },
  { feature: 'Timeline & Notes',            basic: 'no',  pro: 'yes',      enterprise: 'yes'       },
  { feature: 'Deals & Pipeline',            basic: 'no',  pro: 'yes',      enterprise: 'yes'       },
  { feature: 'Tasks & Reminders',           basic: 'no',  pro: 'yes',      enterprise: 'yes'       },
  { feature: 'Analytics Reports',           basic: 'no',  pro: 'yes',      enterprise: 'yes'       },
  { feature: 'Email Campaigns',             basic: 'no',  pro: 'no',       enterprise: 'yes'       },
  { feature: 'Team Members',                basic: 'no',  pro: 'up to 3',  enterprise: 'Unlimited' },
]

function Cell({ value }: { value: string }) {
  if (value === 'yes') return <Check className="h-4 w-4 text-emerald-500 mx-auto" />
  if (value === 'no')  return <X     className="h-4 w-4 text-slate-300 mx-auto" />
  return <span className="text-xs text-slate-600">{value}</span>
}

export function UpgradeModal() {
  const dispatch = useAppDispatch()
  const { open, message } = useAppSelector(s => s.ui.upgradeModal)
  const close = () => dispatch(hideUpgradeModal())

  return (
    <Modal open={open} onClose={close} size="xl">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50">
            <Zap className="h-7 w-7 text-amber-500" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Upgrade Required</h2>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">{message}</p>
          </div>
        </div>

        {/* Plan comparison table */}
        <div className="rounded-xl border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider w-1/2">Feature</th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">Basic</th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-brand-500 uppercase tracking-wider bg-brand-50/60">Pro</th>
                <th className="px-3 py-3 text-center text-xs font-semibold text-purple-600 uppercase tracking-wider">Enterprise</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {PLAN_FEATURES.map(row => (
                <tr key={row.feature} className="hover:bg-slate-50/50">
                  <td className="px-4 py-2.5 text-slate-700 text-xs">{row.feature}</td>
                  <td className="px-3 py-2.5 text-center"><Cell value={row.basic} /></td>
                  <td className="px-3 py-2.5 text-center bg-brand-50/30"><Cell value={row.pro} /></td>
                  <td className="px-3 py-2.5 text-center"><Cell value={row.enterprise} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={close}>Close</Button>
          <Button
            onClick={() => { window.location.href = 'mailto:support@ohmaihealth.cloud?subject=Plan Upgrade Request' }}
          >
            <Zap className="h-4 w-4" />Contact us to upgrade
          </Button>
        </div>
      </div>
    </Modal>
  )
}
