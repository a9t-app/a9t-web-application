"use client"

import { useCallback, useEffect, useState } from "react"

import { supabase } from "@/lib/supabase"

export interface UseHasMcpTokenReturn {
  hasToken: boolean
  isLoading: boolean
}

/**
 * Returns whether the current user has at least one non-revoked MCP token.
 * When not signed in, returns hasToken: true so no warning is shown.
 */
export function useHasMcpToken(): UseHasMcpTokenReturn {
  const [hasToken, setHasToken] = useState(true)
  const [isLoading, setIsLoading] = useState(true)

  const check = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setHasToken(true)
      setIsLoading(false)
      return
    }

    const { data, error } = await supabase
      .from("mcp_tokens")
      .select("id")
      .is("revoked_at", null)
      .limit(1)
      .maybeSingle()

    setHasToken(!error && data != null)
    setIsLoading(false)
  }, [])

  useEffect(() => {
    void check()
  }, [check])

  return { hasToken, isLoading }
}
