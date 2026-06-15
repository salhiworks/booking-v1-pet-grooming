import { createClient } from '@supabase/supabase-js'

const rawUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || ''
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || ''

function looksLikeValidUrl(value: string): boolean {
  if (!value) return false
  if (value.includes('PASTE_YOUR')) return false
  try {
    // eslint-disable-next-line no-new
    new URL(value)
    return true
  } catch {
    return false
  }
}

function looksLikeValidKey(value: string): boolean {
  if (!value) return false
  if (value.includes('PASTE_YOUR')) return false
  return value.length > 20
}

export const isSupabaseConfigured: boolean =
  looksLikeValidUrl(rawUrl) && looksLikeValidKey(rawKey)

// Use a safe placeholder URL when env is missing so createClient does not throw
// during module load. The app will show a setup screen instead.
const safeUrl = looksLikeValidUrl(rawUrl) ? rawUrl : 'https://placeholder.supabase.co'
const safeKey = looksLikeValidKey(rawKey) ? rawKey : 'placeholder-anon-key'

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file and restart the dev server.'
  )
}

export const supabase = createClient(safeUrl, safeKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
})
