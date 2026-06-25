import { useState } from 'react'
import { Sparkles, Brain, Mail, Zap, Copy, Check } from 'lucide-react'
import { Modal } from '@/presentation/components/ui/Modal'
import { Button } from '@/presentation/components/ui/Button'
import { Select } from '@/presentation/components/ui/Select'
import { Badge } from '@/presentation/components/ui/Badge'
import { useLeadScore, useFollowUpSuggestions, useGenerateEmail } from '@/presentation/hooks/client/useAi'
import type { LeadResponse } from '@/shared/types/lead'

const CHANNEL_ICONS: Record<string, string> = {
  EMAIL: '✉️', CALL: '📞', WHATSAPP: '💬', MEETING: '🤝', SMS: '📱',
}

const GRADE_COLOR: Record<string, string> = {
  A: 'text-emerald-600 bg-emerald-50',
  B: 'text-blue-600 bg-blue-50',
  C: 'text-yellow-600 bg-yellow-50',
  D: 'text-orange-600 bg-orange-50',
  F: 'text-red-600 bg-red-50',
}

const PURPOSE_OPTIONS = [
  { value: 'follow-up',     label: 'Follow-up'     },
  { value: 'introduction',  label: 'Introduction'  },
  { value: 'proposal',      label: 'Proposal'      },
  { value: 'thank-you',     label: 'Thank You'     },
  { value: 're-engagement', label: 'Re-engagement' },
]

const TONE_OPTIONS = [
  { value: 'professional', label: 'Professional' },
  { value: 'friendly',     label: 'Friendly'     },
  { value: 'formal',       label: 'Formal'       },
  { value: 'casual',       label: 'Casual'       },
]

export function LeadAiPanel({ lead, onClose }: { lead: LeadResponse; onClose: () => void }) {
  const [activeTab, setActiveTab]       = useState<'score' | 'followup' | 'email'>('score')
  const [scoreEnabled, setScoreEnabled]       = useState(false)
  const [followupEnabled, setFollowupEnabled] = useState(false)
  const [purpose, setPurpose] = useState('follow-up')
  const [tone, setTone]       = useState('professional')
  const [copied, setCopied]   = useState(false)

  const { data: score,   isLoading: scoreLoading }   = useLeadScore(lead.id, scoreEnabled)
  const { data: followup, isLoading: followupLoading } = useFollowUpSuggestions(lead.id, followupEnabled)
  const { mutate: generateEmail, data: email, isPending: emailLoading } = useGenerateEmail()

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Modal open onClose={onClose} title="AI Insights" size="lg">
      <div className="space-y-4">
        {/* Lead name */}
        <div className="flex items-center gap-2 px-1">
          <Sparkles className="h-4 w-4 text-purple-500" />
          <span className="text-sm font-medium text-slate-700">{lead.name || lead.phone}</span>
          <Badge variant="grey">{lead.status}</Badge>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-100">
          {(['score', 'followup', 'email'] as const).map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'text-purple-600 border-b-2 border-purple-500'
                  : 'text-slate-500 hover:text-slate-700'
              }`}>
              {tab === 'score' ? '🎯 Lead Score' : tab === 'followup' ? '⚡ Follow-up' : '✉️ Email'}
            </button>
          ))}
        </div>

        {/* ── Score Tab ─────────────────────────────────────────── */}
        {activeTab === 'score' && (
          <div className="space-y-4">
            {!scoreEnabled ? (
              <div className="text-center py-6">
                <Brain className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500 mb-4">AI will analyze this lead and give a quality score</p>
                <Button onClick={() => setScoreEnabled(true)}>
                  <Sparkles className="h-4 w-4" />Score this Lead
                </Button>
              </div>
            ) : scoreLoading ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-20 bg-slate-100 rounded-xl" />
                <div className="h-12 bg-slate-100 rounded-xl" />
                <div className="h-12 bg-slate-100 rounded-xl" />
              </div>
            ) : score ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50">
                  <div className="relative h-20 w-20 flex-shrink-0">
                    <svg className="rotate-[-90deg]" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#7c3aed"
                        strokeWidth="3" strokeDasharray={`${score.score} 100`} strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold text-slate-800">{score.score}</span>
                    </div>
                  </div>
                  <div>
                    <div className={`inline-flex items-center px-2.5 py-1 rounded-lg text-lg font-bold mb-1 ${GRADE_COLOR[score.grade] ?? 'text-slate-600 bg-slate-100'}`}>
                      Grade {score.grade}
                    </div>
                    <p className="text-sm text-slate-600">{score.summary}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-emerald-50">
                    <p className="text-xs font-semibold text-emerald-700 mb-2">✅ Strengths</p>
                    <ul className="space-y-1">
                      {score.strengths.map((s, i) => (
                        <li key={i} className="text-xs text-emerald-600">• {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-3 rounded-xl bg-red-50">
                    <p className="text-xs font-semibold text-red-700 mb-2">⚠️ Weaknesses</p>
                    <ul className="space-y-1">
                      {score.weaknesses.map((w, i) => (
                        <li key={i} className="text-xs text-red-600">• {w}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* ── Follow-up Tab ──────────────────────────────────────── */}
        {activeTab === 'followup' && (
          <div className="space-y-4">
            {!followupEnabled ? (
              <div className="text-center py-6">
                <Zap className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                <p className="text-sm text-slate-500 mb-4">AI will suggest the best next actions for this lead</p>
                <Button onClick={() => setFollowupEnabled(true)}>
                  <Sparkles className="h-4 w-4" />Get Suggestions
                </Button>
              </div>
            ) : followupLoading ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-slate-100 rounded-xl" />)}
              </div>
            ) : followup?.suggestions?.length ? (
              <div className="space-y-3">
                {followup.suggestions.map((s, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <span className="text-xl">{CHANNEL_ICONS[s.channel] ?? '📋'}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-medium text-slate-800">{s.action}</p>
                        <Badge variant={s.priority === 'High' ? 'red' : s.priority === 'Medium' ? 'yellow' : 'grey'}>
                          {s.priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500">{s.rationale}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        )}

        {/* ── Email Tab ──────────────────────────────────────────── */}
        {activeTab === 'email' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <Select label="Purpose" value={purpose} onChange={setPurpose} options={PURPOSE_OPTIONS} />
              <Select label="Tone"    value={tone}    onChange={setTone}    options={TONE_OPTIONS}    />
            </div>

            <Button loading={emailLoading}
              onClick={() => generateEmail({
                recipientName:  lead.name,
                recipientEmail: lead.email,
                purpose,
                tone,
                context: (lead as LeadResponse & { message?: string; notes?: string }).message
                  ?? (lead as LeadResponse & { message?: string; notes?: string }).notes,
              })}>
              <Mail className="h-4 w-4" />Generate Email
            </Button>

            {email && (
              <div className="space-y-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-semibold text-slate-500 mb-1">Subject</p>
                  <p className="text-sm font-medium text-slate-800">{email.subject}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-xs font-semibold text-slate-500">Body</p>
                    <button onClick={() => handleCopy(email.body)}
                      className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-colors">
                      {copied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <pre className="text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed max-h-48 overflow-y-auto">
                    {email.body}
                  </pre>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  )
}
