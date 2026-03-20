"use client"

import type { ReactNode } from "react"
import { useCallback, useEffect, useState } from "react"
import { Copy, Check, Ban } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { supabase } from "@/lib/supabase"

const MCP_BASE_URL =
  process.env.NEXT_PUBLIC_MCP_BASE_URL ?? "http://localhost:4010"

interface McpTokenRow {
  id: string
  jti: string
  created_at: string
  last_used_at: string | null
  revoked_at: string | null
}

function maskToken(jti: string): string {
  if (jti.length <= 4) return "••••••••"
  return "••••" + jti.slice(-4)
}

function formatDate(iso: string | null): string {
  if (!iso) return "—"
  const d = new Date(iso)
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
    timeStyle: "short",
  }).format(d)
}

interface TokenHistoryTableProps {
  rows: McpTokenRow[]
  revokingId: string | null
  onRevoke: (tokenId: string) => void
}

function TokenHistoryTable({
  rows,
  revokingId,
  onRevoke,
}: Readonly<TokenHistoryTableProps>): ReactNode {
  return (
    <div className="rounded-md border">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b bg-muted/50">
            <th className="px-3 py-2 font-medium">Token</th>
            <th className="px-3 py-2 font-medium">Created</th>
            <th className="px-3 py-2 font-medium">Last used</th>
            <th className="px-3 py-2 font-medium" />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b last:border-0">
              <td className="font-mono px-3 py-2">
                {row.revoked_at ? (
                  <span className="text-muted-foreground">
                    {maskToken(row.jti)}{" "}
                    <span className="italic">(revoked)</span>
                  </span>
                ) : (
                  maskToken(row.jti)
                )}
              </td>
              <td className="px-3 py-2 text-muted-foreground">
                {formatDate(row.created_at)}
              </td>
              <td className="px-3 py-2 text-muted-foreground">
                {formatDate(row.last_used_at)}
              </td>
              <td className="px-3 py-2">
                {row.revoked_at ? null : (
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 gap-1 px-2 text-xs text-destructive hover:text-destructive"
                    disabled={revokingId === row.id}
                    onClick={() => onRevoke(row.id)}
                  >
                    <Ban aria-hidden className="h-3 w-3" />
                    {revokingId === row.id ? "Revoking\u2026" : "Revoke"}
                  </Button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function renderTokenHistorySection(
  loading: boolean,
  rows: McpTokenRow[],
  revokingId: string | null,
  onRevoke: (tokenId: string) => void
): ReactNode {
  if (loading) {
    return (
      <p className="text-xs text-muted-foreground">Loading…</p>
    )
  }
  if (rows.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        No tokens yet. Create one above.
      </p>
    )
  }
  return (
    <TokenHistoryTable
      rows={rows}
      revokingId={revokingId}
      onRevoke={onRevoke}
    />
  )
}

export default function SettingsPage() {
  const [currentToken, setCurrentToken] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [tokenError, setTokenError] = useState<string | null>(null)
  const [isCopied, setIsCopied] = useState(false)
  const [tokenHistory, setTokenHistory] = useState<McpTokenRow[]>([])
  const [tokenHistoryLoading, setTokenHistoryLoading] = useState(true)
  const [revokingId, setRevokingId] = useState<string | null>(null)

  const [password, setPassword] = useState("")
  const [passwordConfirm, setPasswordConfirm] = useState("")
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState<{
    text: string
    isError: boolean
  } | null>(null)

  const fetchTokenHistory = useCallback(async () => {
    setTokenHistoryLoading(true)
    const { data, error } = await supabase
      .from("mcp_tokens")
      .select("id, jti, created_at, last_used_at, revoked_at")
      .order("created_at", { ascending: false })
    if (!error) setTokenHistory((data as McpTokenRow[]) ?? [])
    setTokenHistoryLoading(false)
  }, [])

  useEffect(() => {
    void fetchTokenHistory()
  }, [fetchTokenHistory])

  async function handleGenerateToken() {
    setTokenError(null)
    setIsGenerating(true)

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setTokenError("You must be signed in to create a token.")
        return
      }

      const res = await fetch("/api/mcp-token", { method: "POST" })
      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setTokenError(data.error ?? "Failed to create token.")
        return
      }

      if (typeof data.token === "string") {
        setCurrentToken(data.token)
        void fetchTokenHistory()
      } else {
        setTokenError("Invalid response from server.")
      }
    } finally {
      setIsGenerating(false)
    }
  }

  async function handleRevokeToken(tokenId: string) {
    setRevokingId(tokenId)
    try {
      const { error } = await supabase
        .from("mcp_tokens")
        .update({ revoked_at: new Date().toISOString() })
        .eq("id", tokenId)

      if (error) {
        setTokenError("Failed to revoke token.")
        return
      }

      setTokenHistory((prev) =>
        prev.map((t) =>
          t.id === tokenId
            ? { ...t, revoked_at: new Date().toISOString() }
            : t
        )
      )
    } finally {
      setRevokingId(null)
    }
  }

  async function handleUpdatePassword(
    event: React.SubmitEvent<HTMLFormElement>
  ) {
    event.preventDefault()
    setPasswordMessage(null)

    if (!password || password !== passwordConfirm) {
      setPasswordMessage({ text: "Passwords do not match.", isError: true })
      return
    }

    setIsUpdatingPassword(true)

    try {
      const { error } = await supabase.auth.updateUser({ password })

      if (error) {
        setPasswordMessage({ text: error.message, isError: true })
        return
      }

      setPassword("")
      setPasswordConfirm("")
      setPasswordMessage({
        text: "Password updated successfully.",
        isError: false,
      })
    } finally {
      setIsUpdatingPassword(false)
    }
  }

  return (
    <div className="flex h-full flex-1 flex-col">
      <header className="flex h-14 items-center border-b bg-card px-4">
        <h1 className="text-sm font-semibold">Account Settings</h1>
      </header>
      <main className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Change Password</CardTitle>
              </CardHeader>
              <CardContent>
                <form className="space-y-4" onSubmit={handleUpdatePassword}>
                  <div className="space-y-2">
                    <Label htmlFor="new-password">New password</Label>
                    <Input
                      autoComplete="new-password"
                      id="new-password"
                      name="new-password"
                      type="password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm password</Label>
                    <Input
                      autoComplete="new-password"
                      id="confirm-password"
                      name="confirm-password"
                      type="password"
                      value={passwordConfirm}
                      onChange={(event) =>
                        setPasswordConfirm(event.target.value)
                      }
                    />
                  </div>
                  {passwordMessage ? (
                    <p
                      aria-live="polite"
                      className={`text-xs ${passwordMessage.isError ? "text-destructive" : "text-muted-foreground"}`}
                    >
                      {passwordMessage.text}
                    </p>
                  ) : null}
                  <Button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="w-full"
                  >
                    {isUpdatingPassword
                      ? "Updating\u2026"
                      : "Update Password"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">MCP Access Token</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Generate a token to connect your MCP client. After
                  generating, copy the config below into your MCP settings.
                </p>
                <Button
                  type="button"
                  disabled={isGenerating}
                  onClick={handleGenerateToken}
                >
                  {isGenerating
                    ? "Creating token\u2026"
                    : "Create New Token"}
                </Button>
                {tokenError ? (
                  <p role="alert" className="text-xs text-destructive">
                    {tokenError}
                  </p>
                ) : null}
                {currentToken ? (
                  <McpConfigSnippet
                    token={currentToken}
                    mcpUrl={`${MCP_BASE_URL}/mcp`}
                    isCopied={isCopied}
                    onCopy={async (text: string) => {
                      await navigator.clipboard.writeText(text)
                      setIsCopied(true)
                      setTimeout(() => setIsCopied(false), 2000)
                    }}
                  />
                ) : null}
                <div className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Token history
                  </p>
                  {renderTokenHistorySection(
                    tokenHistoryLoading,
                    tokenHistory,
                    revokingId,
                    handleRevokeToken
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
      </main>
    </div>
  )
}

interface McpConfigSnippetProps {
  token: string
  mcpUrl: string
  isCopied: boolean
  onCopy: (text: string) => void
}

function McpConfigSnippet({
  token,
  mcpUrl,
  isCopied,
  onCopy,
}: Readonly<McpConfigSnippetProps>) {
  const config = JSON.stringify(
    {
      a9t: {
        url: mcpUrl,
        headers: {
          A9T_TOKEN: token,
        },
      },
    },
    null,
    2
  )

  return (
    <div className="space-y-2 rounded-md border bg-muted/40 p-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground">
          Add this to your MCP config:
        </p>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 gap-1 px-2 text-xs"
          onClick={() => onCopy(config)}
        >
          {isCopied ? (
            <>
              <Check aria-hidden className="h-3 w-3" /> Copied
            </>
          ) : (
            <>
              <Copy aria-hidden className="h-3 w-3" /> Copy
            </>
          )}
        </Button>
      </div>
      <pre className="overflow-x-auto rounded bg-muted p-2 font-mono text-xs leading-relaxed">
        {config}
      </pre>
      <p className="text-xs text-muted-foreground">
        Store this securely — the token will not be shown again.
      </p>
    </div>
  )
}
