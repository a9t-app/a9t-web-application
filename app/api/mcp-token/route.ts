import { SignJWT } from "jose"
import { createClient } from "@/lib/supabase-server"
import { NextResponse } from "next/server"
import { headers } from "next/headers"

const JWT_ISSUER = "a9t-mcp"
const JWT_AUDIENCE = "a9t-mcp-server"

const TOKEN_RATE_WINDOW_MS = 60_000
const TOKEN_RATE_LIMIT = 5
const rateLimitMap = new Map<string, { count: number; resetAt: number }>()

function isRateLimited(key: string): boolean {
  const now = Date.now()
  const entry = rateLimitMap.get(key)
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + TOKEN_RATE_WINDOW_MS })
    return false
  }
  entry.count++
  return entry.count > TOKEN_RATE_LIMIT
}

export async function POST() {
  const headerStore = await headers()
  const ip = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown"
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many requests. Try again later." },
      { status: 429 }
    )
  }

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json(
      { error: "You must be signed in to create a token." },
      { status: 401 }
    )
  }

  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) {
    console.error("JWT_SECRET must be set and at least 32 characters")
    return NextResponse.json(
      { error: "Server configuration error." },
      { status: 500 }
    )
  }

  const jti = crypto.randomUUID()
  const expiresInSeconds = 30 * 24 * 60 * 60 // 30 days

  const token = await new SignJWT({
    sub: user.id,
    email: user.email ?? undefined,
    jti,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime(Math.floor(Date.now() / 1000) + expiresInSeconds)
    .sign(new TextEncoder().encode(secret))

  const { error } = await supabase.from("mcp_tokens").insert({
    user_id: user.id,
    jti,
  })

  if (error) {
    console.error("Failed to store mcp_tokens row:", error)
    return NextResponse.json(
      { error: "Failed to register token." },
      { status: 500 }
    )
  }

  return NextResponse.json({ token })
}
