import { Routes, Route } from 'react-router-dom'
import PublicSite from './pages/PublicSite'
import AdminGate from './pages/AdminGate'
import NotFound from './pages/NotFound'
import ErrorBoundary from './components/ErrorBoundary'
import SetupNotice from './components/SetupNotice'
import DemoBanner from './components/DemoBanner'
import SetupScreen from './components/SetupScreen'
import { isSupabaseConfigured } from './lib/supabase'

export default function App() {
  // A production build without Supabase settings shows only the setup screen
  // (demo data and the dev SetupNotice stay development-only).
  if (import.meta.env.PROD && !isSupabaseConfigured) return <SetupScreen />

  return (
    <ErrorBoundary>
      {!isSupabaseConfigured && <DemoBanner />}
      <Routes>
        <Route path="/" element={<PublicSite />} />
        <Route
          path="/admin/*"
          element={isSupabaseConfigured ? <AdminGate /> : <SetupNotice />}
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </ErrorBoundary>
  )
}
