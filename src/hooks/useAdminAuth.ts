import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

type AuthState = {
  loading: boolean
  isAuthed: boolean
  isAdmin: boolean | null // null = unknown / not checked
  userEmail: string | null
  userId: string | null
  signOut: () => Promise<void>
  recheck: () => Promise<void>
}

export function useAdminAuth(): AuthState {
  const [loading, setLoading] = useState(true)
  const [isAuthed, setIsAuthed] = useState(false)
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null)
  const [userEmail, setUserEmail] = useState<string | null>(null)
  const [userId, setUserId] = useState<string | null>(null)

  async function evaluate() {
    setLoading(true)
    try {
      const sessionRes = await supabase.auth.getSession()
      const session = sessionRes.data.session

      if (!session) {
        setIsAuthed(false)
        setIsAdmin(null)
        setUserEmail(null)
        setUserId(null)
        return
      }

      const userRes = await supabase.auth.getUser()
      const user = userRes.data.user
      if (!user) {
        setIsAuthed(false)
        setIsAdmin(null)
        setUserEmail(null)
        setUserId(null)
        return
      }

      setIsAuthed(true)
      setUserEmail(user.email ?? null)
      setUserId(user.id)

      try {
        const { data } = await supabase
          .from('admin_users')
          .select('id, user_id')
          .eq('user_id', user.id)
          .maybeSingle()

        setIsAdmin(!!data)
      } catch {
        // On transient query errors, do not sign the user out — just mark
        // admin status unknown. The UI will show an inline message.
        setIsAdmin(null)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    evaluate()

    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      // Re-evaluate on sign in / sign out / token refresh.
      if (
        event === 'SIGNED_IN' ||
        event === 'SIGNED_OUT' ||
        event === 'TOKEN_REFRESHED' ||
        event === 'USER_UPDATED'
      ) {
        evaluate()
      }
    })
    return () => {
      sub.subscription.unsubscribe()
    }
  }, [])

  async function signOut() {
    await supabase.auth.signOut()
    // onAuthStateChange will fire and update state.
  }

  return {
    loading,
    isAuthed,
    isAdmin,
    userEmail,
    userId,
    signOut,
    recheck: evaluate
  }
}
