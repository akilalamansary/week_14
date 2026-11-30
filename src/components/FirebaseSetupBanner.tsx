import { AlertTriangle } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'

export function FirebaseSetupBanner() {
  const { isFirebaseConfigured, isDemoMode } = useAuth()

  if (isFirebaseConfigured) return null

  return (
    <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          <span>
            <strong className="font-semibold text-amber-100">
              Firebase keys not configured yet:
            </strong>{' '}
            Add your Web App config to{' '}
            <code className="rounded bg-amber-950/80 px-1.5 py-0.5 text-amber-200">
              .env.local
            </code>{' '}
            (see{' '}
            <code className="rounded bg-amber-950/80 px-1.5 py-0.5 text-amber-200">
              .env.example
            </code>
            ) and restart Vite for live Firebase Auth
            {isDemoMode ? ' — currently running in Classroom Demo Mode.' : '.'}
          </span>
        </div>
      </div>
    </div>
  )
}
