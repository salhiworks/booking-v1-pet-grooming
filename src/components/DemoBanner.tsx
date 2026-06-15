import { useState } from 'react'
import { Info, X } from 'lucide-react'

export default function DemoBanner() {
  const [open, setOpen] = useState(true)
  if (!open) return null
  return (
    <div className="bg-ink-900 text-cream-100 text-sm">
      <div className="container-page py-2.5 flex items-center gap-3">
        <Info className="h-4 w-4 text-teal-200 flex-shrink-0" />
        <p className="flex-1 leading-snug">
          <span className="font-medium">Demo mode</span>
          <span className="text-cream-100/80">
            {' '}— Supabase isn't connected yet. Sample services and hours are
            shown. Add your keys to{' '}
            <code className="bg-white/10 rounded px-1 py-0.5">.env</code> and
            restart{' '}
            <code className="bg-white/10 rounded px-1 py-0.5">npm run dev</code>{' '}
            to go live.
          </span>
        </p>
        <button
          onClick={() => setOpen(false)}
          aria-label="Dismiss"
          className="opacity-70 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
