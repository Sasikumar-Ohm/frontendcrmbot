import { useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { Eye, EyeOff, ShoppingCart, BarChart3, Bot, Package, ArrowRight } from 'lucide-react'
import { useLogin, useAuthState } from '@/presentation/hooks/useAuth'
import { Button } from '@/presentation/components/ui/Button'

const FEATURES = [
  { icon: ShoppingCart, label: 'Order Management',  desc: 'Automated end-to-end flow'     },
  { icon: Package,      label: 'Product Catalog',   desc: 'WhatsApp-native browsing'      },
  { icon: BarChart3,    label: 'Live Analytics',    desc: 'Revenue & customer insights'   },
  { icon: Bot,          label: 'Smart Bot',         desc: 'AI-powered auto-replies'       },
]

export function LoginPage() {
  const { isAuthenticated, role } = useAuthState()
  const { mutate: login, isPending } = useLogin()

  const [email,    setEmail]    = useState(() => localStorage.getItem('rememberedEmail') ?? '')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [remember, setRemember] = useState(() => !!localStorage.getItem('rememberedEmail'))
  const [errors,   setErrors]   = useState<{ email?: string; password?: string }>({})

  if (isAuthenticated) {
    return <Navigate to={role === 'SUPER_ADMIN' ? '/admin/dashboard' : '/dashboard'} replace />
  }

  const validate = () => {
    const e: typeof errors = {}
    if (!email.trim())   e.email    = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email'
    if (!password)       e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!validate()) return
    if (remember) localStorage.setItem('rememberedEmail', email)
    else          localStorage.removeItem('rememberedEmail')
    login({ email, password })
  }

  return (
    <div className="min-h-screen flex bg-white">

      {/* ── Left branding panel ──────────────────────────────── */}
      <div className="hidden lg:flex flex-col w-[52%] relative overflow-hidden"
        style={{ background: 'linear-gradient(145deg, #091e5f 0%, #0d2878 50%, #0a1f6b 100%)' }}>

        {/* Decorative circles */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-40 -left-40 h-[30rem] w-[30rem] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.06) 0%, transparent 70%)' }} />
          <div className="absolute top-1/2 -right-32 h-[22rem] w-[22rem] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.05) 0%, transparent 70%)' }} />
          <div className="absolute -bottom-32 left-1/4 h-[26rem] w-[26rem] rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%)' }} />
          {/* Grid lines */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
        </div>

        <div className="relative flex flex-col h-full px-14 py-12">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white overflow-hidden p-1.5" style={{ width: 160 }}>
              <img src="/ohmailogo.png" alt="OhmaiCart" className="h-8 w-full object-contain" />
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            {/* Live badge */}
            <div className="flex items-center gap-2 w-fit mb-7 rounded-full px-3 py-1.5"
              style={{ background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.25)' }}>
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-300 text-xs font-medium">WhatsApp Business API</span>
            </div>

            <h1 className="text-[3.25rem] font-bold text-white leading-[1.08] tracking-tight">
              Sell smarter<br />
              <span style={{ color: 'rgba(255,255,255,0.45)' }}>on WhatsApp</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed max-w-[22rem]" style={{ color: 'rgba(255,255,255,0.55)' }}>
              The all-in-one commerce platform for WhatsApp Business — built for speed, scale, and simplicity.
            </p>

            {/* Feature grid */}
            <div className="mt-9 grid grid-cols-2 gap-3">
              {FEATURES.map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex items-start gap-3 rounded-2xl p-4 transition-colors"
                  style={{ background: 'rgba(255,255,255,0.055)', border: '1px solid rgba(255,255,255,0.09)' }}>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                    style={{ background: 'rgba(255,255,255,0.12)' }}>
                    <Icon className="h-4 w-4 text-white" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold leading-tight">{label}</p>
                    <p className="text-xs mt-0.5 leading-snug" style={{ color: 'rgba(255,255,255,0.45)' }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats */}
            <div className="mt-8 pt-7 flex items-center gap-8" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              {[
                { value: '10k+',  label: 'Orders processed' },
                { value: '500+',  label: 'Active stores'    },
                { value: '99.9%', label: 'Uptime SLA'       },
              ].map(s => (
                <div key={s.label}>
                  <p className="text-white font-bold text-2xl tracking-tight">{s.value}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.38)' }}>{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.22)' }}>© 2026 OhmaiCart. All rights reserved.</p>
        </div>
      </div>

      {/* ── Right form panel ─────────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12"
        style={{ background: '#f8fafc' }}>

        {/* Mobile logo */}
        <div className="flex items-center mb-10 lg:hidden">
          <img src="/ohmailogo.png" alt="OhmaiCart" className="h-9 object-contain" />
        </div>

        {/* Card */}
        <div className="w-full max-w-[23rem]">
          <div className="rounded-2xl bg-white px-8 py-9"
            style={{ boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07), 0 16px 48px -8px rgba(9,30,95,0.1)', border: '1px solid #e8ecf4' }}>

            {/* Header */}
            <div className="mb-7">
              <div className="mb-5">
                <img src="/ohmailogo.png" alt="OhmaiCart" className="h-9 object-contain" />
              </div>
              <h2 className="text-[1.6rem] font-bold text-slate-900 tracking-tight leading-tight">Welcome back</h2>
              <p className="text-slate-400 text-sm mt-1.5">Sign in to your portal</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email address</label>
                <input
                  type="email" autoFocus autoComplete="email" value={email}
                  placeholder="you@business.com"
                  onChange={e => { setEmail(e.target.value); setErrors(p => ({ ...p, email: undefined })) }}
                  className="h-11 w-full rounded-xl border px-4 text-sm text-slate-900 placeholder-slate-400 transition-all outline-none"
                  style={{
                    borderColor: errors.email ? '#ef4444' : '#e2e8f0',
                    boxShadow: errors.email ? '0 0 0 3px rgba(239,68,68,0.1)' : undefined,
                  }}
                  onFocus={e => { if (!errors.email) e.target.style.borderColor = '#091e5f'; e.target.style.boxShadow = '0 0 0 3px rgba(9,30,95,0.1)' }}
                  onBlur={e => { if (!errors.email) { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none' } }}
                />
                {errors.email && <p className="mt-1.5 text-xs text-red-500">{errors.email}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'} autoComplete="current-password" value={password}
                    placeholder="Enter your password"
                    onChange={e => { setPassword(e.target.value); setErrors(p => ({ ...p, password: undefined })) }}
                    className="h-11 w-full rounded-xl border px-4 pr-11 text-sm text-slate-900 placeholder-slate-400 transition-all outline-none"
                    style={{
                      borderColor: errors.password ? '#ef4444' : '#e2e8f0',
                      boxShadow: errors.password ? '0 0 0 3px rgba(239,68,68,0.1)' : undefined,
                    }}
                    onFocus={e => { if (!errors.password) e.target.style.borderColor = '#091e5f'; e.target.style.boxShadow = '0 0 0 3px rgba(9,30,95,0.1)' }}
                    onBlur={e => { if (!errors.password) { e.target.style.borderColor = '#e2e8f0'; e.target.style.boxShadow = 'none' } }}
                  />
                  <button type="button" tabIndex={-1} onClick={() => setShowPass(s => !s)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                    {showPass
                      ? <EyeOff className="h-4 w-4" />
                      : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1.5 text-xs text-red-500">{errors.password}</p>}
              </div>

              {/* Remember me */}
              <div className="flex items-center gap-2.5">
                <input id="remember" type="checkbox" checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-brand-500 cursor-pointer" />
                <label htmlFor="remember" className="text-sm text-slate-500 cursor-pointer select-none">
                  Remember me
                </label>
              </div>

              {/* Submit */}
              <button type="submit" disabled={isPending}
                className="flex w-full items-center justify-center gap-2 h-11 rounded-xl text-sm font-semibold text-white transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #091e5f 0%, #0d2878 100%)', boxShadow: '0 4px 14px rgba(9,30,95,0.35)' }}
                onMouseEnter={e => { if (!isPending) (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 20px rgba(9,30,95,0.45)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 14px rgba(9,30,95,0.35)' }}>
                {isPending
                  ? <><span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />Signing in…</>
                  : <>Sign in <ArrowRight className="h-4 w-4" /></>}
              </button>
            </form>
          </div>

          {/* Footer link */}
          <p className="text-center text-sm text-slate-400 mt-6">
            Don't have an account?{' '}
            <Link to="/signup" className="font-semibold text-brand-500 hover:underline underline-offset-2">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
