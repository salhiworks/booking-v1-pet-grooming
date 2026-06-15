import { Routes, Route } from 'react-router-dom'
import PublicSite from './pages/PublicSite'
import AdminGate from './pages/AdminGate'
import NotFound from './pages/NotFound'
import ErrorBoundary from './components/ErrorBoundary'
import SetupNotice from './components/SetupNotice'
import DemoBanner from './components/DemoBanner'
import { isSupabaseConfigured } from './lib/supabase'

export default function App() {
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
