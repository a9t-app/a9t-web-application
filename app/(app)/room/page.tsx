"use client"

import { NoTokenWarning } from "@/components/room/no-token-warning"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useHasMcpToken } from "@/hooks/use-has-mcp-token"

export default function DashboardPage() {
  const { hasToken, isLoading } = useHasMcpToken()

  return (
    <div className="flex h-full flex-1 flex-col min-h-0">
      <main className="flex flex-1 flex-col items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-base">
              Select a Room From the Sidebar
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {!isLoading && !hasToken ? (
              <p className="text-sm text-muted-foreground">
                Create a token in Settings first, then you can create or open
                a room from the sidebar.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Use the sidebar to create a new room or pick an existing one.
                When you select a room, the conversation will appear here.
              </p>
            )}
          </CardContent>
        </Card>
      </main>
      {!isLoading && !hasToken ? (
        <div className="shrink-0 p-4">
          <NoTokenWarning />
        </div>
      ) : null}
    </div>
  )
}
