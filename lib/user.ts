/**
 * Returns a display name for the user from metadata or email.
 */
export function getDisplayName(user: {
  email?: string | null
  user_metadata?: unknown
}): string {
  const meta = user.user_metadata as
    | { full_name?: string; name?: string }
    | null
    | undefined
  return meta?.full_name ?? meta?.name ?? user.email ?? "Account"
}
