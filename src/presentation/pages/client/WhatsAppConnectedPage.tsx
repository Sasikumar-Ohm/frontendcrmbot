import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, XCircle, MessageCircle } from 'lucide-react'

export function WhatsAppConnectedPage() {
  const [params] = useSearchParams()
  const success = params.get('success') === 'true'
  const phone   = params.get('phone')

  useEffect(() => {
    // Notify opener and close this popup
    if (window.opener) {
      window.opener.postMessage(
        { type: 'WHATSAPP_CONNECTED', success, phone },
        window.location.origin
      )
      window.close()
    }
  }, [success, phone])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-10 max-w-sm w-full text-center space-y-4">
        <div className="flex justify-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500">
            <MessageCircle className="h-7 w-7 text-white" />
          </div>
        </div>

        {success ? (
          <>
            <CheckCircle2 className="h-10 w-10 text-green-500 mx-auto" />
            <h1 className="text-xl font-bold text-slate-900">WhatsApp Connected!</h1>
            {phone && <p className="text-sm text-slate-500">{phone}</p>}
            <p className="text-sm text-slate-400">You can close this window.</p>
          </>
        ) : (
          <>
            <XCircle className="h-10 w-10 text-red-400 mx-auto" />
            <h1 className="text-xl font-bold text-slate-900">Connection Failed</h1>
            <p className="text-sm text-slate-400">Something went wrong. Please try again.</p>
          </>
        )}
      </div>
    </div>
  )
}
