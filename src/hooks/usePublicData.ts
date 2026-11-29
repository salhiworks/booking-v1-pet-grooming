import { useEffect, useState } from 'react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type {
  BlockedDate,
  BusinessHour,
  BusinessSettings,
  Service
} from '../lib/types'
import {
  DEMO_BLOCKED_DATES,
  DEMO_BUSINESS_HOURS,
  DEMO_SERVICES,
  DEMO_SETTINGS
} from '../lib/demoData'

type PublicData = {
  services: Service[]
  businessHours: BusinessHour[]
  blockedDates: BlockedDate[]
  settings: BusinessSettings | null
  loading: boolean
  error: string | null
  /** The load failed because the tables do not exist yet (fresh database). */
  setupMissing: boolean
  isDemo: boolean
  refresh: () => Promise<void>
}

export function usePublicData(): PublicData {
  const [services, setServices] = useState<Service[]>([])
  const [businessHours, setBusinessHours] = useState<BusinessHour[]>([])
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([])
  const [settings, setSettings] = useState<BusinessSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [setupMissing, setSetupMissing] = useState(false)

  async function load() {
    setLoading(true)
    setError(null)
    setSetupMissing(false)

    if (!isSupabaseConfigured) {
      // Demo mode — pre-populated so the website is fully explorable.
      setServices(DEMO_SERVICES)
      setBusinessHours(DEMO_BUSINESS_HOURS)
      setBlockedDates(DEMO_BLOCKED_DATES)
      setSettings(DEMO_SETTINGS)
      setLoading(false)
      return
    }

    try {
      const [svc, bh, bd, bs] = await Promise.all([
        supabase
          .from('services')
          .select('*')
          .eq('is_active', true)
          .order('price', { ascending: true }),
        supabase.from('business_hours').select('*').order('weekday'),
        supabase.from('blocked_dates').select('*'),
        supabase.from('business_settings').select('*').limit(1).maybeSingle()
      ])

      if (svc.error) throw svc.error
      if (bh.error) throw bh.error
      if (bd.error) throw bd.error
      if (bs.error && bs.error.code !== 'PGRST116') throw bs.error

      setServices((svc.data as Service[]) || [])
      setBusinessHours((bh.data as BusinessHour[]) || [])
      setBlockedDates((bd.data as BlockedDate[]) || [])
      setSettings((bs.data as BusinessSettings) || null)
    } catch (e: any) {
      // eslint-disable-next-line no-console
      console.error('Failed to load public data', e)
      setError(e?.message || 'Unable to load data.')
      // Table not found: the setup SQL has not been run on this database yet.
      setSetupMissing(e?.code === 'PGRST205' || e?.code === '42P01')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return {
    services,
    businessHours,
    blockedDates,
    settings,
    loading,
    error,
    setupMissing,
    isDemo: !isSupabaseConfigured,
    refresh: load
  }
}
