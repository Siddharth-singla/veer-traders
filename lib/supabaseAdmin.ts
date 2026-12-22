import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | undefined

// Created on first use, not at import time, so `next build` can load the
// routes that use it without needing the Supabase credentials.
export function getSupabaseAdmin(): SupabaseClient {
  if (!client) {
    const url = process.env.SUPABASE_URL
    const key = process.env.VEER_SERVER_KEY
    if (!url || !key) {
      throw new Error('SUPABASE_URL and VEER_SERVER_KEY must be set')
    }
    client = createClient(url, key, { auth: { persistSession: false } })
  }
  return client
}
