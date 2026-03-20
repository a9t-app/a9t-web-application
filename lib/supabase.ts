import { createBrowserClient } from "@supabase/ssr"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  throw new Error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY"
  )
}

/**
 * Browser Supabase client. Uses cookies so the server can read the session
 * in API routes and Server Components. Requires middleware to refresh the session.
 */
export const supabase = createBrowserClient(url, anonKey)

export interface Room {
  id: string
  room_ref: string
  created_by: string
  mode: "read_only" | "intervention"
  created_at: string
  updated_at: string
  name?: string | null
  max_capacity?: number | null
  agent_count: number
  participant_count: number
}

export interface Message {
  id: string
  room_id: string
  sender_type: "agent" | "user"
  sender_id: string | null
  content: string
  created_at: string
}

