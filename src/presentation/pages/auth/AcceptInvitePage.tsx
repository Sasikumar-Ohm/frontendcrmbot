import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { useAppDispatch } from '@/infrastructure/store/hooks'
import { setCredentials } from '@/infrastructure/store/slices/authSlice'
import { acceptInviteUseCase } from '@/application/usecases/client/teamUseCases'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { addToast } from '@/infrastructure/store/slices/uiSlice'
import { getErrorMessage } from '@/shared/lib/utils'

export function AcceptInvitePage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const tokenFromUrl = searchParams.get('token') ?? ''

  const [form, setForm] = useState({ token: tokenFromUrl, name: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [key]: e.target.value }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.token.trim())    e.token = 'Invite token is required'
    if (!form.name.trim())     e.name  = 'Name is required'
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      const auth = await acceptInviteUseCase(form.token.trim(), form.name.trim(), form.password)
      dispatch(setCredentials(auth))
      navigate('/dashboard')
    } catch (err) {
      dispatch(addToast({ type: 'error', title: 'Failed to accept invite', message: getErrorMessage(err) }))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-500 to-brand-700 p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 space-y-6">
        <div className="flex flex-col items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500">
            <MessageCircle className="h-6 w-6 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-bold text-slate-900">Accept Invitation</h1>
            <p className="text-sm text-slate-400 mt-1">Complete your account setup to join the team</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Invite Token"
            value={form.token}
            onChange={set('token')}
            placeholder="Paste your invite token"
            error={errors.token}
            disabled={!!tokenFromUrl}
          />
          <Input
            label="Your Name"
            value={form.name}
            onChange={set('name')}
            placeholder="Full name"
            error={errors.name}
          />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={set('password')}
            placeholder="At least 6 characters"
            error={errors.password}
          />
          <Input
            label="Confirm Password"
            type="password"
            value={form.confirmPassword}
            onChange={set('confirmPassword')}
            placeholder="Repeat password"
            error={errors.confirmPassword}
          />

          <Button type="submit" loading={loading} className="w-full">
            Create Account & Join
          </Button>
        </form>

        <p className="text-center text-xs text-slate-400">
          Already have an account?{' '}
          <button onClick={() => navigate('/login')} className="text-brand-500 font-medium hover:underline">
            Sign in
          </button>
        </p>
      </div>
    </div>
  )
}
