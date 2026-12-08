import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export type AuthUser = {
  id: string
  email: string
  displayName: string | null
}

export function userFromSupabase(user: User): AuthUser {
  const meta = user.user_metadata ?? {}
  const name =
    (typeof meta.full_name === 'string' && meta.full_name) ||
    (typeof meta.name === 'string' && meta.name) ||
    null

  return {
    id: user.id,
    email: user.email ?? '',
    displayName: name,
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) return null
  return userFromSupabase(data.user)
}

export function signInWithGoogle() {
  return supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  })
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}