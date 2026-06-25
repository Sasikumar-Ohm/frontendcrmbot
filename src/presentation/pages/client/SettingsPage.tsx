import { useState, useEffect, useRef, useCallback } from 'react'
import { Bot, Truck, Bell, MessageCircle, CheckCircle2, Wifi, WifiOff, CreditCard, Mail } from 'lucide-react'
import { useSettings, useUpdateSettings } from '@/presentation/hooks/client/useSettings'
import { useWhatsAppStatus, useWhatsAppConnect } from '@/presentation/hooks/client/useWhatsapp'
import { useQueryClient } from '@tanstack/react-query'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Switch } from '@/presentation/components/ui/Switch'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import type { ClientSettings, PaymentGateway } from '@/shared/types'

function SettingsSection({ icon, title, description, children, onSave, saving, saved }: {
  icon: React.ReactNode; title: string; description: string; children: React.ReactNode
  onSave: () => void; saving: boolean; saved: boolean
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">{icon}</div>
        <div>
          <h2 className="font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{description}</p>
        </div>
      </div>
      <div className="p-6 space-y-4">
        {children}
        <div className="flex items-center justify-between pt-2 border-t border-slate-50">
          {saved && (
            <span className="flex items-center gap-1.5 text-xs text-brand-500">
              <CheckCircle2 className="h-4 w-4" />Saved successfully
            </span>
          )}
          <div className="ml-auto">
            <Button size="sm" onClick={onSave} loading={saving}>Save Changes</Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function SettingsPage() {
  const { data, isLoading }              = useSettings()
  const { mutate: save, isPending }      = useUpdateSettings()
  const [savedKey, setSavedKey]          = useState<string | null>(null)
  const dispatch                         = useAppDispatch()
  const queryClient                      = useQueryClient()
  const { data: waStatus, isLoading: waLoading } = useWhatsAppStatus()
  const { mutate: getConnectUrl, isPending: connecting } = useWhatsAppConnect()
  const popupRef                         = useRef<Window | null>(null)

  const [form, setForm] = useState<ClientSettings>({
    greetingMessage: '', closedMessage: '', deliveryCharge: 0,
    upiId: '', botOpenTime: '09:00', botCloseTime: '21:00',
    reorderReminderEnabled: false, reorderReminderDays: 30,
    whatsappAccessToken: '', whatsappPhoneId: '', whatsappPhoneNumber: '',
    paymentGateway: undefined,
    razorpayKeyId: '', razorpayKeySecret: '',
    ccavenueMerchantId: '', ccavenueAccessCode: '', ccavenueWorkingKey: '',
    senderName: '', replyToEmail: '',
  })

  useEffect(() => {
    if (data) setForm({
      ...data,
      whatsappAccessToken: '',
      razorpayKeySecret:   '',
      ccavenueWorkingKey:  '',
    })
  }, [data])

  const saveSection = (key: string, payload: Partial<ClientSettings>) => {
    save(payload, {
      onSuccess: () => {
        setSavedKey(key)
        setTimeout(() => setSavedKey(null), 3000)
        if (key === 'email') dispatch(addToast({ type: 'success', title: 'Email settings saved' }))
      },
    })
  }

  const handleWhatsAppMessage = useCallback((e: MessageEvent) => {
    if (e.origin !== window.location.origin) return
    if (e.data?.type !== 'WHATSAPP_CONNECTED') return
    window.removeEventListener('message', handleWhatsAppMessage)
    popupRef.current = null
    if (e.data.success) {
      dispatch(addToast({ type: 'success', title: 'WhatsApp connected!', message: e.data.phone ?? undefined }))
      queryClient.invalidateQueries({ queryKey: ['whatsapp-status'] })
    } else {
      dispatch(addToast({ type: 'error', title: 'WhatsApp connection failed', message: 'Please try again.' }))
    }
  }, [dispatch, queryClient])

  const handleConnect = () => {
    getConnectUrl(undefined, {
      onSuccess: ({ authUrl }) => {
        const popup = window.open(authUrl, 'whatsapp-connect', 'width=600,height=700,scrollbars=yes')
        if (!popup) {
          dispatch(addToast({ type: 'error', title: 'Popup blocked', message: 'Please allow popups for this site.' }))
          return
        }
        popupRef.current = popup
        window.addEventListener('message', handleWhatsAppMessage)
      },
      onError: () => {
        dispatch(addToast({ type: 'error', title: 'Could not start connection', message: 'Please try again.' }))
      },
    })
  }

  if (isLoading) {
    return (
      <div className="p-6 space-y-5">
        <Skeleton className="h-8 w-40" />
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
            <Skeleton className="h-6 w-48" /><Skeleton className="h-24 w-full" /><Skeleton className="h-24 w-full" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-400 mt-0.5">Configure your WhatsApp store preferences</p>
      </div>

      <SettingsSection icon={<Bot className="h-5 w-5" />} title="Bot Settings"
        description="Configure your WhatsApp bot messages and hours"
        onSave={() => saveSection('bot', {
          greetingMessage: form.greetingMessage, closedMessage: form.closedMessage,
          botOpenTime: form.botOpenTime, botCloseTime: form.botCloseTime,
        })} saving={isPending} saved={savedKey === 'bot'}>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Greeting Message</label>
          <textarea value={form.greetingMessage} rows={3}
            onChange={e => setForm(p => ({ ...p, greetingMessage: e.target.value }))}
            placeholder="Welcome! How can I help you today?"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Closed Message</label>
          <textarea value={form.closedMessage} rows={3}
            onChange={e => setForm(p => ({ ...p, closedMessage: e.target.value }))}
            placeholder="We're currently closed. We'll be back at 9 AM."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent resize-none" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Open Time</label>
            <input type="time" value={form.botOpenTime}
              onChange={e => setForm(p => ({ ...p, botOpenTime: e.target.value }))}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Close Time</label>
            <input type="time" value={form.botCloseTime}
              onChange={e => setForm(p => ({ ...p, botCloseTime: e.target.value }))}
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection icon={<Truck className="h-5 w-5" />} title="Delivery & Payment"
        description="Set delivery charges and UPI payment details"
        onSave={() => saveSection('delivery', { deliveryCharge: form.deliveryCharge, upiId: form.upiId })}
        saving={isPending} saved={savedKey === 'delivery'}>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Delivery Charge</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">₹</span>
              <input type="number" min="0" step="0.01" value={form.deliveryCharge}
                onChange={e => setForm(p => ({ ...p, deliveryCharge: parseFloat(e.target.value) || 0 }))}
                className="h-10 w-full rounded-lg border border-slate-200 pl-7 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
          </div>
          <Input label="UPI ID" value={form.upiId}
            onChange={e => setForm(p => ({ ...p, upiId: e.target.value }))}
            placeholder="yourname@upi" hint="Customers will see this for payment" />
        </div>
      </SettingsSection>

      <SettingsSection icon={<Bell className="h-5 w-5" />} title="Reorder Reminders"
        description="Automatically remind customers to reorder"
        onSave={() => saveSection('reminders', {
          reorderReminderEnabled: form.reorderReminderEnabled,
          reorderReminderDays:    form.reorderReminderDays,
        })} saving={isPending} saved={savedKey === 'reminders'}>
        <Switch checked={form.reorderReminderEnabled}
          onCheckedChange={v => setForm(p => ({ ...p, reorderReminderEnabled: v }))}
          label="Enable Reorder Reminders"
          description="Send automated WhatsApp reminders to repeat customers" />
        {form.reorderReminderEnabled && (
          <Input label="Remind after (days)" type="number" min="1" max="365"
            value={form.reorderReminderDays}
            onChange={e => setForm(p => ({ ...p, reorderReminderDays: parseInt(e.target.value) || 30 }))}
            hint="Days after last order to send reminder" />
        )}
      </SettingsSection>

      {/* WhatsApp Business */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <MessageCircle className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">WhatsApp Business</h2>
            <p className="text-xs text-slate-400 mt-0.5">Connect via Facebook OAuth or enter credentials manually</p>
          </div>
        </div>
        <div className="p-6 space-y-5">

          {/* Connection status */}
          {waLoading ? (
            <Skeleton className="h-12 w-full" />
          ) : waStatus?.connected ? (
            <div className="flex items-center gap-3 rounded-xl bg-green-50 border border-green-100 px-4 py-3">
              <Wifi className="h-5 w-5 text-green-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-800">Connected</p>
                {waStatus.phoneNumber && <p className="text-xs text-green-600 mt-0.5">{waStatus.phoneNumber}</p>}
              </div>
              <CheckCircle2 className="h-4 w-4 text-green-500 ml-auto shrink-0" />
            </div>
          ) : (
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 border border-slate-200 px-4 py-3">
              <WifiOff className="h-5 w-5 text-slate-400 shrink-0" />
              <p className="text-sm text-slate-500">Not connected</p>
            </div>
          )}

          {/* OAuth connect */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Quick Connect</p>
            <p className="text-xs text-slate-400">
              Opens a Facebook login popup — credentials are fetched automatically.
            </p>
            <Button onClick={handleConnect} loading={connecting} size="sm" className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              {waStatus?.connected ? 'Reconnect via Facebook' : 'Connect via Facebook'}
            </Button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 border-t border-slate-100" />
            <span className="text-xs text-slate-300 font-medium">or enter manually</span>
            <div className="flex-1 border-t border-slate-100" />
          </div>

          {/* Manual fields */}
          <div className="space-y-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Manual Configuration</p>
            <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs text-amber-700">
              Access Token is masked. Leave blank to keep the current value unchanged.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Phone Number ID"
                value={form.whatsappPhoneId ?? ''}
                onChange={e => setForm(p => ({ ...p, whatsappPhoneId: e.target.value }))}
                placeholder="1152507377938976"
                hint="From Meta App Dashboard → WhatsApp → Configuration"
              />
              <Input
                label="WhatsApp Number"
                value={form.whatsappPhoneNumber ?? ''}
                onChange={e => setForm(p => ({ ...p, whatsappPhoneNumber: e.target.value }))}
                placeholder="+1 555 555 5555"
                hint="The business phone number in E.164 format"
              />
            </div>
            <Input
              label="Access Token"
              type="password"
              value={form.whatsappAccessToken ?? ''}
              onChange={e => setForm(p => ({ ...p, whatsappAccessToken: e.target.value }))}
              placeholder="EAAxxxxxxx — paste to update"
              hint="Permanent token from Meta App Dashboard"
            />
          </div>

          {/* Save */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-50">
            {savedKey === 'whatsapp' && (
              <span className="flex items-center gap-1.5 text-xs text-brand-500">
                <CheckCircle2 className="h-4 w-4" />Saved successfully
              </span>
            )}
            <div className="ml-auto">
              <Button size="sm" loading={isPending}
                onClick={() => saveSection('whatsapp', {
                  whatsappPhoneId:     form.whatsappPhoneId     || undefined,
                  whatsappPhoneNumber: form.whatsappPhoneNumber || undefined,
                  whatsappAccessToken: form.whatsappAccessToken || undefined,
                })}>
                Save Credentials
              </Button>
            </div>
          </div>

        </div>
      </div>

      {/* Email Campaign Settings */}
      <SettingsSection icon={<Mail className="h-5 w-5" />} title="Email Campaign Settings"
        description="Configure sender details for your email campaigns"
        onSave={() => {
          if (form.replyToEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.replyToEmail)) {
            dispatch(addToast({ type: 'error', title: 'Invalid email', message: 'Reply-To Email must be a valid email address.' }))
            return
          }
          saveSection('email', { senderName: form.senderName, replyToEmail: form.replyToEmail || undefined })
        }}
        saving={isPending} saved={savedKey === 'email'}>
        <Input
          label="Sender Name"
          value={form.senderName ?? ''}
          onChange={e => setForm(p => ({ ...p, senderName: e.target.value }))}
          placeholder="My Shop"
          hint="This name appears in your customers' inbox as the email sender"
        />
        <Input
          label="Reply-To Email"
          type="email"
          value={form.replyToEmail ?? ''}
          onChange={e => setForm(p => ({ ...p, replyToEmail: e.target.value }))}
          placeholder="myshop@gmail.com"
          hint="When customers reply to your campaign emails, replies go to this address. Leave blank to use the platform default."
        />
      </SettingsSection>

      {/* Payment Gateway */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">Payment Gateway</h2>
            <p className="text-xs text-slate-400 mt-0.5">Configure how customers pay for their orders</p>
          </div>
        </div>
        <div className="p-6 space-y-5">

          {/* Gateway selector */}
          <div className="grid grid-cols-2 gap-3">
            {(['RAZORPAY', 'CCAVENUE'] as PaymentGateway[]).map(gw => (
              <button key={gw} type="button"
                onClick={() => setForm(p => ({ ...p, paymentGateway: gw }))}
                className={`flex flex-col items-center justify-center gap-2 rounded-xl border-2 py-4 px-3 text-sm font-semibold transition-all ${
                  form.paymentGateway === gw
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                }`}>
                <span className="text-lg">{gw === 'RAZORPAY' ? '💳' : '🏦'}</span>
                {gw === 'RAZORPAY' ? 'Razorpay' : 'CCAvenue'}
              </button>
            ))}
          </div>

          {/* Razorpay fields */}
          {form.paymentGateway === 'RAZORPAY' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs text-amber-700">
                Keys are masked for security. Leave blank to keep current values unchanged.
              </div>
              <Input label="Key ID" value={form.razorpayKeyId ?? ''}
                onChange={e => setForm(p => ({ ...p, razorpayKeyId: e.target.value }))}
                placeholder="rzp_live_xxxxxxxxxxxx"
                hint="From Razorpay Dashboard → Settings → API Keys" />
              <Input label="Key Secret" type="password" value={form.razorpayKeySecret ?? ''}
                onChange={e => setForm(p => ({ ...p, razorpayKeySecret: e.target.value }))}
                placeholder="Paste to update"
                hint="Keep this secret — never share it publicly" />
            </div>
          )}

          {/* CCAvenue fields */}
          {form.paymentGateway === 'CCAVENUE' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs text-amber-700">
                Keys are masked for security. Leave blank to keep current values unchanged.
              </div>
              <Input label="Merchant ID" value={form.ccavenueMerchantId ?? ''}
                onChange={e => setForm(p => ({ ...p, ccavenueMerchantId: e.target.value }))}
                placeholder="Your CCAvenue Merchant ID"
                hint="From CCAvenue Dashboard → Profile" />
              <Input label="Access Code" value={form.ccavenueAccessCode ?? ''}
                onChange={e => setForm(p => ({ ...p, ccavenueAccessCode: e.target.value }))}
                placeholder="Your CCAvenue Access Code"
                hint="From CCAvenue Dashboard → Payment Gateway Settings" />
              <Input label="Working Key" type="password" value={form.ccavenueWorkingKey ?? ''}
                onChange={e => setForm(p => ({ ...p, ccavenueWorkingKey: e.target.value }))}
                placeholder="Paste to update"
                hint="Encryption key — keep this secret" />
            </div>
          )}

          {!form.paymentGateway && (
            <p className="text-sm text-slate-400 text-center py-2">Select a payment gateway above to configure it</p>
          )}

          {/* Save */}
          <div className="flex items-center justify-between pt-2 border-t border-slate-50">
            {savedKey === 'payment' && (
              <span className="flex items-center gap-1.5 text-xs text-brand-500">
                <CheckCircle2 className="h-4 w-4" />Saved successfully
              </span>
            )}
            <div className="ml-auto">
              <Button size="sm" loading={isPending} disabled={!form.paymentGateway}
                onClick={() => saveSection('payment', {
                  paymentGateway:     form.paymentGateway,
                  razorpayKeyId:      form.razorpayKeyId      || undefined,
                  razorpayKeySecret:  form.razorpayKeySecret  || undefined,
                  ccavenueMerchantId: form.ccavenueMerchantId || undefined,
                  ccavenueAccessCode: form.ccavenueAccessCode || undefined,
                  ccavenueWorkingKey: form.ccavenueWorkingKey || undefined,
                })}>
                Save Payment Settings
              </Button>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
