import { Loader2, PawPrint, ShieldAlert } from 'lucide-react'
import { Link, Route, Routes } from 'react-router-dom'
import { useAdminAuth } from '../hooks/useAdminAuth'
import AdminLogin from '../components/admin/AdminLogin'
import AdminLayout from '../components/admin/AdminLayout'
import AdminOverview from '../components/admin/pages/AdminOverview'
import AdminAppointments from '../components/admin/pages/AdminAppointments'
import AdminServices from '../components/admin/pages/AdminServices'
import AdminHours from '../components/admin/pages/AdminHours'
import AdminBlocked from '../components/admin/pages/AdminBlocked'
import AdminSettings from '../components/admin/pages/AdminSettings'

export default function AdminGate() {
  const auth = useAdminAuth()

  if (auth.loading) {
    return (
      <div className="min-h-screen grid place-items-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 rounded-xl bg-teal-700 grid place-items-center text-cream-50 mb-4">
            <PawPrint className="h-6 w-6" />
          </div>
          <div className="flex items-center gap-2 text-ink-600 text-sm">
            <Loader2 className="h-4 w-4 animate-spin" />
            Verifying access…
          </div>
        </div>
      </div>
    )
  }

  if (!auth.isAuthed) {
    return <AdminLogin />
  }

  if (auth.isAdmin === false) {
    return (
      <div className="min-h-screen grid place-items-center p-6">
        <div className="card-lux p-10 max-w-md text-center">
          <div className="mx-auto h-12 w-12 rounded-xl bg-coral-100 grid place-items-center text-coral-500 mb-4">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl mb-2">Not authorized</h1>
          <p className="text-ink-600 text-sm mb-6">
            You are signed in as <span className="font-medium text-ink-900">{auth.userEmail}</span>, but
            you are not authorized as an admin.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button onClick={auth.signOut} className="btn-secondary">
              Sign out
            </button>
            <Link to="/" className="btn-ghost">
              Back to website
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (auth.isAdmin === null) {
    return (
      <div className="min-h-screen grid place-items-center p-6">
        <div className="card-lux p-10 max-w-md text-center">
          <h1 className="font-display text-xl mb-2">Couldn't verify admin access</h1>
          <p className="text-ink-600 text-sm mb-6">
            There was a temporary issue checking your admin permissions. You
            are still signed in.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button onClick={auth.recheck} className="btn-primary">
              Try again
            </button>
            <button onClick={auth.signOut} className="btn-secondary">
              Sign out
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Admin verified — render dashboard routes
  return (
    <Routes>
      <Route element={<AdminLayout email={auth.userEmail} onSignOut={auth.signOut} />}>
        <Route index element={<AdminOverview />} />
        <Route path="appointments" element={<AdminAppointments />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="hours" element={<AdminHours />} />
        <Route path="blocked-dates" element={<AdminBlocked />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
    </Routes>
  )
}
