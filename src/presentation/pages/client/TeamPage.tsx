import { useState } from 'react'
import { UsersRound, Plus, MoreVertical, Mail } from 'lucide-react'
import {
  useTeam, useInviteTeamMember, useUpdateTeamRole,
  useDeactivateTeamMember, useReactivateTeamMember,
  useRemoveTeamMember, useResendInvite,
} from '@/presentation/hooks/client/useTeam'
import { Badge } from '@/presentation/components/ui/Badge'
import { Button } from '@/presentation/components/ui/Button'
import { Input } from '@/presentation/components/ui/Input'
import { Select } from '@/presentation/components/ui/Select'
import { Modal } from '@/presentation/components/ui/Modal'
import { Skeleton } from '@/presentation/components/ui/Skeleton'
import { EmptyState } from '@/presentation/components/ui/EmptyState'
import { formatDateShort } from '@/shared/lib/utils'
import type { TeamMemberResponse } from '@/shared/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const roleVariant = (r: string): 'purple' | 'blue' | 'grey' =>
  ({ OWNER: 'purple', ADMIN: 'blue', AGENT: 'grey' } as Record<string, any>)[r] ?? 'grey'

const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'AGENT', label: 'Agent' },
]

// ─── Member Actions Dropdown ──────────────────────────────────────────────────

function MemberActions({ member }: { member: TeamMemberResponse }) {
  const [open, setOpen] = useState(false)
  const [showChangeRole, setShowChangeRole] = useState(false)
  const [newRole, setNewRole] = useState(member.teamRole)
  const { mutate: updateRole, isPending: updatingRole } = useUpdateTeamRole()
  const { mutate: deactivate, isPending: deactivating }  = useDeactivateTeamMember()
  const { mutate: reactivate, isPending: reactivating }  = useReactivateTeamMember()
  const { mutate: remove }                               = useRemoveTeamMember()
  const { mutate: resend, isPending: resending }         = useResendInvite()

  if (member.teamRole === 'OWNER') return null

  return (
    <div className="relative">
      <button onClick={() => setOpen(o => !o)}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
        <MoreVertical className="h-4 w-4" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-9 z-20 w-44 bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden">
            <button onClick={() => { setShowChangeRole(true); setOpen(false) }}
              className="w-full text-left px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors">
              Change Role
            </button>
            {member.invitePending && (
              <button onClick={() => { resend(member.id); setOpen(false) }} disabled={resending}
                className="w-full text-left px-3 py-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-40">
                Resend Invite
              </button>
            )}
            {member.isActive ? (
              <button onClick={() => { deactivate(member.id); setOpen(false) }} disabled={deactivating}
                className="w-full text-left px-3 py-2.5 text-xs font-medium text-yellow-600 hover:bg-yellow-50 transition-colors disabled:opacity-40">
                Deactivate
              </button>
            ) : (
              <button onClick={() => { reactivate(member.id); setOpen(false) }} disabled={reactivating}
                className="w-full text-left px-3 py-2.5 text-xs font-medium text-emerald-600 hover:bg-emerald-50 transition-colors disabled:opacity-40">
                Reactivate
              </button>
            )}
            <button onClick={() => { if (confirm('Remove this member?')) { remove(member.id); setOpen(false) } }}
              className="w-full text-left px-3 py-2.5 text-xs font-medium text-red-600 hover:bg-red-50 transition-colors">
              Remove
            </button>
          </div>
        </>
      )}

      {showChangeRole && (
        <Modal open onClose={() => setShowChangeRole(false)} title="Change Role" size="sm">
          <div className="space-y-4">
            <Select label="New Role" value={newRole} onChange={v => setNewRole(v as typeof newRole)}
              options={ROLE_OPTIONS} />
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setShowChangeRole(false)}>Cancel</Button>
              <Button loading={updatingRole}
                onClick={() => updateRole({ id: member.id, teamRole: newRole }, { onSuccess: () => setShowChangeRole(false) })}>
                Save
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}

// ─── Invite Modal ─────────────────────────────────────────────────────────────

function InviteMemberModal({ onClose }: { onClose: () => void }) {
  const { mutate, isPending } = useInviteTeamMember()
  const [form, setForm] = useState({ email: '', name: '', teamRole: 'AGENT' })

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [key]: e.target.value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.email.trim()) return
    mutate(
      { email: form.email.trim(), name: form.name.trim() || undefined, teamRole: form.teamRole },
      { onSuccess: onClose }
    )
  }

  return (
    <Modal open onClose={onClose} title="Invite Team Member" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Email *" type="email" value={form.email} onChange={set('email')} placeholder="colleague@example.com" />
        <Input label="Name (optional)" value={form.name} onChange={set('name')} placeholder="Full name" />
        <Select label="Role" value={form.teamRole}
          onChange={v => setForm(p => ({ ...p, teamRole: v }))} options={ROLE_OPTIONS} />
        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isPending}>
            <Mail className="h-4 w-4" />Send Invite
          </Button>
        </div>
      </form>
    </Modal>
  )
}

// ─── Member Card ──────────────────────────────────────────────────────────────

function MemberCard({ member }: { member: TeamMemberResponse }) {
  const initials = (member.name || member.email).slice(0, 2).toUpperCase()

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-100">
            <span className="text-base font-bold text-brand-500">{initials}</span>
          </div>
          <div>
            <p className="font-semibold text-slate-800">{member.name || '—'}</p>
            <p className="text-xs text-slate-400">{member.email}</p>
          </div>
        </div>
        <MemberActions member={member} />
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Role</span>
          <Badge variant={roleVariant(member.teamRole)}>{member.teamRole}</Badge>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">Status</span>
          {member.invitePending ? (
            <Badge variant="yellow">Pending Invite</Badge>
          ) : member.isActive ? (
            <Badge variant="green" dot>Active</Badge>
          ) : (
            <Badge variant="grey" dot>Inactive</Badge>
          )}
        </div>
        {member.joinedAt && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Joined</span>
            <span className="text-xs text-slate-700">{formatDateShort(member.joinedAt)}</span>
          </div>
        )}
        {member.invitedBy && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">Invited by</span>
            <span className="text-xs text-slate-700">{member.invitedBy}</span>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Team Page ────────────────────────────────────────────────────────────────

export function TeamPage() {
  const { data: members, isLoading } = useTeam()
  const [showInvite, setShowInvite]  = useState(false)

  return (
    <div className="p-6 space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Team</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage team members and permissions</p>
        </div>
        <Button onClick={() => setShowInvite(true)}>
          <Plus className="h-4 w-4" />Invite Member
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-3">
              <div className="flex items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-2xl" />
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-16 w-full" />
            </div>
          ))}
        </div>
      ) : !members?.length ? (
        <EmptyState icon={<UsersRound className="h-10 w-10" />} title="No team members yet"
          message="Invite your first team member to collaborate"
          action={{ label: 'Invite Member', onClick: () => setShowInvite(true) }} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {members.map(m => <MemberCard key={m.id} member={m} />)}
        </div>
      )}

      {showInvite && <InviteMemberModal onClose={() => setShowInvite(false)} />}
    </div>
  )
}
