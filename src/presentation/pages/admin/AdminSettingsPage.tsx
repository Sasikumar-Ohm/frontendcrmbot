import { useState, useEffect } from 'react'
import { Settings, Eye, EyeOff, CheckCircle2, ExternalLink } from 'lucide-react'
import { useAdminSettings, useUpdateAdminSettings } from '@/presentation/hooks/admin/useAdminSettings'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import type { AdminSettings } from '@/infrastructure/http/admin/adminService'

const EMPTY: AdminSettings = {
  'meta.app_id': '',
  'meta.app_secret': '',
  'meta.redirect_uri': '',
  'portal.base_url': '',
}

export function AdminSettingsPage() {
  const { data, isLoading }           = useAdminSettings()
  const { mutate: save, isPending }   = useUpdateAdminSettings()
  const [form, setForm]               = useState<AdminSettings>(EMPTY)
  const [showSecret, setShowSecret]   = useState(false)
  const [saved, setSaved]             = useState(false)

  useEffect(() => {
    if (data) setForm({ ...data, 'meta.app_secret': '' })
  }, [data])

  const set = (key: keyof AdminSettings) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [key]: e.target.value }))

  const handleSave = () => {
    const payload: AdminSettings = { ...form }
    // Don't overwrite secret if left blank
    if (!payload['meta.app_secret'].trim()) delete (payload as Partial<AdminSettings>)['meta.app_secret']
    save(payload as AdminSettings, {
      onSuccess: () => {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      },
    })
  }

  if (isLoading) {
    return (
      <div className="p-6 space-y-5">
        <Skeleton className="h-8 w-48" />
        <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">System Settings</h1>
        <p className="text-sm text-slate-400 mt-0.5">Configure Meta App credentials and portal URLs</p>
      </div>

      {/* Meta App Config */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Meta App Configuration</h2>
            <p className="text-xs text-slate-400 mt-0.5">WhatsApp Business API credentials from Meta Developer Console</p>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs text-amber-700">
            App Secret is masked. Leave blank to keep the existing value unchanged.
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Meta App ID"
              value={form['meta.app_id']}
              onChange={set('meta.app_id')}
              placeholder="1234567890123456"
              hint="From Meta Developer Console → App Settings"
            />

            <div className="w-full">
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Meta App Secret
              </label>
              <div className="relative">
                <input
                  type={showSecret ? 'text' : 'password'}
                  value={form['meta.app_secret']}
                  onChange={set('meta.app_secret')}
                  placeholder="Leave blank to keep current"
                  className="h-10 w-full rounded-lg border border-slate-200 px-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
                <button
                  type="button"
                  onClick={() => setShowSecret(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="mt-1 text-xs text-slate-400">From Meta Developer Console → App Settings</p>
            </div>
          </div>

          <Input
            label="OAuth Redirect URI"
            value={form['meta.redirect_uri']}
            onChange={set('meta.redirect_uri')}
            placeholder="https://yourdomain.com/api/v1/client/whatsapp/callback"
            hint="Must match exactly what's set in your Meta App's OAuth settings"
          />

          <Input
            label="Portal Base URL"
            value={form['portal.base_url']}
            onChange={set('portal.base_url')}
            placeholder="https://yourdomain.com"
            hint="Used to build the post-OAuth redirect back to the portal"
          />

          <div className="flex items-center justify-between pt-2 border-t border-slate-50">
            {saved && (
              <span className="flex items-center gap-1.5 text-xs text-brand-500">
                <CheckCircle2 className="h-4 w-4" />Saved successfully
              </span>
            )}
            <div className="ml-auto">
              <Button size="sm" onClick={handleSave} loading={isPending}>Save Settings</Button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick reference */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100">
          <h2 className="font-semibold text-slate-900">Setup Reference</h2>
          <p className="text-xs text-slate-400 mt-0.5">Steps to configure your Meta App for WhatsApp OAuth</p>
        </div>
        <div className="p-6 space-y-3">
          {[
            { step: '1', text: 'Go to Meta Developer Console and create or open your app' },
            { step: '2', text: 'Under "WhatsApp → Configuration", add the Redirect URI above to the allowlist' },
            { step: '3', text: 'Copy your App ID and App Secret from "App Settings → Basic"' },
            { step: '4', text: 'Set the Portal Base URL to your frontend domain so the OAuth popup returns correctly' },
          ].map(({ step, text }) => (
            <div key={step} className="flex items-start gap-3">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500 text-[10px] font-bold text-white mt-0.5">
                {step}
              </span>
              <p className="text-sm text-slate-600">{text}</p>
            </div>
          ))}
          <a
            href="https://developers.facebook.com/apps"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-brand-500 hover:underline mt-1"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Open Meta Developer Console
          </a>
        </div>
      </div>
    </div>
  )
}
