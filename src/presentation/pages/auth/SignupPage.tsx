import { useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { Eye, EyeOff, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react'
import { useSignup, useAuthState } from '@/presentation/hooks/useAuth'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import type { SignupRequest } from '@/shared/types'

type FormErrors = Partial<Record<keyof SignupRequest, string>>

const EMPTY: SignupRequest = {
  businessName: '', ownerName: '', email: '', password: '',
  whatsappPhoneId: '', whatsappAccessToken: '', whatsappPhoneNumber: '',
  deliveryCharge: undefined,
}

const STEPS = [
  { title: 'Business info',   desc: 'Tell us about your business' },
  { title: 'Your account',    desc: 'Secure your login details'   },
  { title: 'WhatsApp setup',  desc: 'Connect your business number' },
]

export function SignupPage() {
  const { isAuthenticated } = useAuthState()
  const { mutate: signup, isPending } = useSignup()

  const [step,     setStep]     = useState(0)
  const [form,     setForm]     = useState<SignupRequest>(EMPTY)
  const [errors,   setErrors]   = useState<FormErrors>({})
  const [showPass, setShowPass] = useState(false)
  const [showToken, setShowToken] = useState(false)

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  const set = (key: keyof SignupRequest) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = key === 'deliveryCharge' ? (parseFloat(e.target.value) || undefined) : e.target.value
    setForm(p => ({ ...p, [key]: value }))
    setErrors(p => ({ ...p, [key]: undefined }))
  }

  const validateStep = (s: number): boolean => {
    const e: FormErrors = {}
    if (s === 0) {
      if (!form.businessName.trim()) e.businessName = 'Required'
      if (!form.ownerName.trim())    e.ownerName    = 'Required'
    }
    if (s === 1) {
      if (!form.email.trim())    e.email    = 'Required'
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email'
      if (!form.password)        e.password = 'Required'
      else if (form.password.length < 8) e.password = 'Minimum 8 characters'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => { if (validateStep(step)) setStep(s => s + 1) }
  const back = () => { setErrors({}); setStep(s => s - 1) }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    signup(form)
  }

  return (
    <div className="min-h-screen flex">
      {/* ── Left panel ─────────────────────────────────────────── */}
      <div className="hidden lg:flex flex-col w-[44%] relative overflow-hidden bg-brand-500">
        {/* Background geometry */}
        <div className="absolute inset-0 pointer-events-none select-none">
          <div className="absolute -top-40 -right-20 h-[28rem] w-[28rem] rounded-full bg-white/5" />
          <div className="absolute top-1/2 -left-24 h-64 w-64 rounded-full bg-white/5" />
          <div className="absolute -bottom-20 right-1/4 h-72 w-72 rounded-full bg-white/[0.04]" />
        </div>

        <div className="relative flex flex-col h-full px-12 py-12">
          {/* Logo */}
          <div className="flex items-center">
            <div className="rounded-xl bg-white overflow-hidden p-1.5" style={{ width: 160 }}>
              <img src="/ohmailogo.png" alt="OhmaiCart" className="h-8 w-full object-contain" />
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3 py-1 mb-6 w-fit">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-white/80 text-xs font-medium">Free to get started</span>
            </div>

            <h1 className="text-4xl font-bold text-white leading-[1.1] tracking-tight">
              Launch your<br />
              <span className="text-white/60">WhatsApp store</span>
            </h1>
            <p className="mt-5 text-white/55 text-base leading-relaxed max-w-xs">
              Set up in minutes. Start accepting orders on WhatsApp from day one.
            </p>

            {/* Setup checklist */}
            <div className="mt-10 space-y-3">
              {[
                'Add your business details',
                'Create a secure account',
                'Connect WhatsApp Business',
                'Start selling immediately',
              ].map((item, i) => (
                <div key={item} className="flex items-center gap-3">
                  <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold
                    ${i < step ? 'bg-emerald-400 border-emerald-400 text-white'
                    : i === step ? 'bg-white/20 border-white/40 text-white'
                    : 'border-white/20 text-white/30'}`}>
                    {i < step ? <CheckCircle2 className="h-3.5 w-3.5" /> : i + 1}
                  </div>
                  <span className={`text-sm ${i < step ? 'text-emerald-300 line-through decoration-emerald-400/50'
                    : i === step ? 'text-white font-medium' : 'text-white/35'}`}>
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-white/25 text-xs">© 2026 OhmaiCart. All rights reserved.</p>
        </div>
      </div>

      {/* ── Right panel ────────────────────────────────────────── */}
      <div className="flex flex-1 items-center justify-center bg-slate-50 px-6 py-12 overflow-y-auto">
        <div className="w-full max-w-[24rem]">
          {/* Mobile logo */}
          <div className="flex items-center mb-8 lg:hidden">
            <img src="/ohmailogo.png" alt="OhmaiCart" className="h-9 object-contain" />
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-6">
            {STEPS.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full flex-1 transition-all duration-300
                ${i <= step ? 'bg-brand-500' : 'bg-slate-200'}`} />
            ))}
          </div>

          <div className="mb-7">
            <p className="text-xs font-semibold text-brand-500 uppercase tracking-widest mb-1">
              Step {step + 1} of {STEPS.length}
            </p>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{STEPS[step].title}</h2>
            <p className="text-slate-500 text-sm mt-1">{STEPS[step].desc}</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Step 0 — Business info */}
            {step === 0 && (
              <div className="space-y-4">
                <Input label="Business Name" required autoFocus
                  value={form.businessName} error={errors.businessName}
                  onChange={set('businessName')} placeholder="e.g. My Bakery" />
                <Input label="Owner / Contact Name" required
                  value={form.ownerName} error={errors.ownerName}
                  onChange={set('ownerName')} placeholder="Ravi Kumar" />
                <Button type="button" className="w-full" size="lg" onClick={next}>
                  Continue <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Step 1 — Account */}
            {step === 1 && (
              <div className="space-y-4">
                <Input label="Email address" required type="email" autoFocus autoComplete="email"
                  value={form.email} error={errors.email}
                  onChange={set('email')} placeholder="you@business.com" />
                <Input label="Password" required type={showPass ? 'text' : 'password'} autoComplete="new-password"
                  value={form.password} error={errors.password}
                  onChange={set('password')} placeholder="Min. 8 characters"
                  rightIcon={
                    <button type="button" tabIndex={-1} onClick={() => setShowPass(s => !s)}
                      className="text-slate-400 hover:text-slate-600 transition-colors">
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  } />
                <div className="flex gap-2 pt-1">
                  <Button type="button" variant="secondary" size="lg" onClick={back} className="flex-1">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </Button>
                  <Button type="button" size="lg" onClick={next} className="flex-1">
                    Continue <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2 — WhatsApp */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-brand-50 border border-brand-100 px-4 py-3 text-xs text-brand-700 leading-relaxed">
                  Find these in your <strong>Meta Business Suite</strong> → WhatsApp → API Setup
                </div>
                <Input label="WhatsApp Phone Number ID" autoFocus
                  value={form.whatsappPhoneId ?? ''} error={errors.whatsappPhoneId}
                  onChange={set('whatsappPhoneId')} placeholder="Phone Number ID from Meta" />
                <Input label="WhatsApp Number"
                  value={form.whatsappPhoneNumber ?? ''} error={errors.whatsappPhoneNumber}
                  onChange={set('whatsappPhoneNumber')} placeholder="+91 98765 43210" />
                <Input label="Access Token" type={showToken ? 'text' : 'password'}
                  value={form.whatsappAccessToken ?? ''} error={errors.whatsappAccessToken}
                  onChange={set('whatsappAccessToken')} placeholder="EAAxxxxxxx…"
                  rightIcon={
                    <button type="button" tabIndex={-1} onClick={() => setShowToken(s => !s)}
                      className="text-slate-400 hover:text-slate-600 transition-colors">
                      {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  } />
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Delivery Charge (₹) <span className="text-slate-400 font-normal">— optional</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">₹</span>
                    <input type="number" min="0" step="0.01" value={form.deliveryCharge ?? ''}
                      onChange={set('deliveryCharge')}
                      className="h-10 w-full rounded-lg border border-slate-200 pl-7 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
                  </div>
                </div>
                <div className="flex gap-2 pt-1">
                  <Button type="button" variant="secondary" size="lg" onClick={back} className="flex-1">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </Button>
                  <Button type="submit" size="lg" loading={isPending} className="flex-1">
                    {isPending ? 'Creating…' : 'Launch store'}
                  </Button>
                </div>
              </div>
            )}
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?{' '}
              <Link to="/login" className="text-brand-500 font-semibold hover:underline">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
