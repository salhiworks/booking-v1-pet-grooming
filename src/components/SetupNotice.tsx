import { ExternalLink, KeyRound, PawPrint } from 'lucide-react'

export default function SetupNotice() {
  return (
    <div className="min-h-screen bg-cream-50 grid place-items-center p-6">
      <div className="w-full max-w-2xl card-lux p-8 lg:p-10">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-11 w-11 rounded-xl bg-teal-700 grid place-items-center text-cream-50 shadow-warm">
            <PawPrint className="h-5 w-5" />
          </div>
          <div>
            <div className="label">Pawsome · Setup</div>
            <h1 className="font-display text-2xl">Connect Supabase to continue</h1>
          </div>
        </div>

        <p className="text-ink-600 mb-6 leading-relaxed">
          The site is running, but Supabase keys are missing or still using the
          placeholder values. Add your project credentials and restart the dev
          server to bring services, booking, and the admin dashboard online.
        </p>

        <div className="rounded-2xl border border-cream-200 bg-cream-50 p-5 mb-6">
          <div className="flex items-center gap-2 mb-3 text-ink-800">
            <KeyRound className="h-4 w-4 text-teal-700" />
            <span className="font-medium text-sm">In your .env file</span>
          </div>
          <pre className="rounded-xl bg-ink-900 text-cream-100 text-xs p-4 overflow-x-auto">
{`VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR-PUBLISHABLE-KEY`}
          </pre>
          <p className="text-xs text-ink-500 mt-3">
            After saving the file, stop the dev server with Ctrl+C and run{' '}
            <code className="bg-white border border-cream-200 rounded px-1.5 py-0.5">npm run dev</code> again.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-start">
          <a
            href="https://supabase.com/dashboard"
            target="_blank"
            rel="noreferrer"
            className="btn-primary"
          >
            Open Supabase dashboard
            <ExternalLink className="h-4 w-4" />
          </a>
          <button onClick={() => location.reload()} className="btn-secondary">
            I added the keys — reload
          </button>
        </div>
      </div>
    </div>
  )
}
