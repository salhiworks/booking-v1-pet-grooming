import {
  Calendar,
  CalendarOff,
  Clock,
  LayoutDashboard,
  LogOut,
  PawPrint,
  Scissors,
  Settings,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'

type Props = {
  email: string | null
  onSignOut: () => void
}

const nav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/appointments', label: 'Appointments', icon: Calendar },
  { to: '/admin/services', label: 'Services', icon: Scissors },
  { to: '/admin/hours', label: 'Business Hours', icon: Clock },
  { to: '/admin/blocked-dates', label: 'Blocked Dates', icon: CalendarOff },
  { to: '/admin/settings', label: 'Business Settings', icon: Settings }
]

export default function AdminLayout({ email, onSignOut }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <div className="min-h-screen flex bg-cream-50">
      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-white border-r border-cream-200
          transform transition-transform lg:transform-none
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center justify-between">
            <Link to="/admin" className="flex items-center gap-2.5">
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
            <button
              className="lg:hidden h-9 w-9 rounded-full border border-ink-300/40 grid place-items-center"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="px-4 flex-1 space-y-1">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition
                  ${isActive ? 'bg-teal-50 text-teal-800 font-medium' : 'text-ink-600 hover:bg-cream-100'}`
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-cream-200">
            <div className="rounded-2xl bg-cream-50 p-4">
              <div className="text-xs text-ink-500 mb-1">Signed in as</div>
              <div className="text-sm text-ink-900 font-medium truncate">
                {email || 'Admin'}
              </div>
              <button
                onClick={onSignOut}
                className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-full border border-ink-300/40 bg-white px-3 py-2 text-xs font-medium hover:border-ink-800 transition"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Backdrop for mobile sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-ink-900/40 z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <main className="flex-1 min-w-0 flex flex-col">
        <div className="lg:hidden sticky top-0 z-20 bg-cream-50 border-b border-cream-200 px-5 h-14 flex items-center justify-between">
          <button
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="h-9 w-9 rounded-full border border-ink-300/40 grid place-items-center"
          >
            <Menu className="h-4 w-4" />
          </button>
          <div className="font-display text-base">Studio Admin</div>
          <div className="w-9" />
        </div>

        <div className="flex-1 p-6 lg:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
