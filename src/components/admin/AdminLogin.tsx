import { useState } from 'react'
import { Eye, EyeOff, Loader2, Lock, Mail, PawPrint } from 'lucide-react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      })
      if (error) throw error
      // onAuthStateChange in useAdminAuth will trigger re-evaluation.
    } catch (err: any) {
      setError(err?.message || 'Unable to sign in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left form */}
      <div className="flex items-center justify-center p-8 lg:p-14">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-10">
            <div className="h-9 w-9 rounded-xl bg-teal-700 grid place-items-center text-cream-50">
              <PawPrint className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-lg">Pawsome</div>
              <div className="text-[10px] uppercase tracking-[0.18em] text-ink-500">
                Studio Admin
              </div>
            </div>
          </Link>

          <h1 className="font-display text-3xl mb-2">Welcome back</h1>
          <p className="text-ink-600 mb-8">
            Sign in to manage appointments, services and studio settings.
          </p>

          <form onSubmit={submit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="label mb-1.5 inline-block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input
                  id="admin-email"
                  className="input pl-10"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            <div>
              <label htmlFor="admin-password" className="label mb-1.5 inline-block">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-400" />
                <input
                  id="admin-password"
                  className="input pl-10 pr-10"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-coral-50 border border-coral-200 text-coral-500 text-sm px-4 py-3">
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full mt-2">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                'Sign in'
              )}
            </button>
          </form>

          <div className="mt-10 text-xs text-ink-500">
            Access is granted via the admin_users table. If you need access,
            contact the studio owner.
          </div>
        </div>
      </div>

      {/* Right visual */}
      <div className="hidden lg:block relative">
        <img
          src="https://images.unsplash.com/photo-1583337130417-3346a1be7dee?auto=format&fit=crop&w=1600&q=80"
          alt="Pet grooming studio"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-ink-900/70 via-ink-900/30 to-transparent" />
        <div className="relative h-full flex items-end p-12 text-cream-50">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] opacity-80">
              Studio Admin
            </div>
            <div className="font-display text-4xl mt-2 max-w-md text-balance">
              Manage every appointment, with care and ease.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
