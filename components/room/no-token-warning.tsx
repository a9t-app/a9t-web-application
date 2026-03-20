"use client"

import Link from "next/link"

import { AlertCircle } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export function NoTokenWarning() {
  return (
    <Card className="border-amber-500/50 bg-amber-500/20">
      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 justify-between">
        <div className="flex items-start gap-2">
          <AlertCircle
            aria-hidden
            className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-500"
          />
          <p className="text-sm text-foreground">
            To create or use a room, you need an MCP access token. Go to your
            profile and open Settings to create one.
          </p>
        </div>
        <Button asChild variant="outline" size="sm" className="shrink-0">
          <Link href="/settings">Create token in Settings</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
