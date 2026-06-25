import { useState, useRef, useEffect } from 'react'
import { Sparkles, Send, X } from 'lucide-react'
import { useAiChat } from '@/presentation/hooks/client/useAi'

interface Message {
  role: 'user' | 'assistant'
  text: string
}

const SUGGESTIONS = [
  'How many leads do I have?',
  'Show open tickets',
  'Which leads need follow-up?',
  "How's my pipeline?",
]

export function AiChatWidget({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', text: 'Hi! I can answer questions about your CRM — leads, tickets, pipeline. Ask me anything!' },
  ])
  const [input, setInput]           = useState('')
  const [showChips, setShowChips]   = useState(true)
  const { mutate, isPending } = useAiChat()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const dispatch = (question: string) => {
    setMessages(m => [...m, { role: 'user', text: question }])
    setShowChips(false)
    mutate(question, {
      onSuccess: res =>
        setMessages(m => [...m, { role: 'assistant', text: res.answer }]),
      onError: () =>
        setMessages(m => [...m, { role: 'assistant', text: 'Sorry, something went wrong. Please try again.' }]),
    })
  }

  const send = () => {
    if (!input.trim() || isPending) return
    const question = input.trim()
    setInput('')
    dispatch(question)
  }

  return (
    <div className="fixed bottom-20 right-6 z-50 w-80 rounded-2xl border border-slate-200 bg-white shadow-xl flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-purple-600 text-white">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4" />
          <span className="text-sm font-semibold">AI Assistant</span>
        </div>
        <button onClick={onClose} className="hover:opacity-70 transition-opacity">
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2 max-h-80 min-h-40">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
              m.role === 'user' ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}>
              {m.text}
            </div>
          </div>
        ))}

        {/* Quick suggestion chips — shown only before first user message */}
        {showChips && !isPending && (
          <div className="flex flex-col gap-1.5 pt-1">
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => dispatch(s)}
                className="text-left text-xs text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 rounded-lg px-3 py-2 transition-colors leading-snug">
                {s}
              </button>
            ))}
          </div>
        )}
        {isPending && (
          <div className="flex justify-start">
            <div className="bg-slate-100 rounded-xl px-3 py-2">
              <div className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:0ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-slate-100 p-3 flex items-center gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Ask about your CRM…"
          className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          disabled={isPending}
        />
        <button onClick={send} disabled={!input.trim() || isPending}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-600 text-white hover:bg-purple-700 disabled:opacity-40 transition-colors">
          <Send className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
