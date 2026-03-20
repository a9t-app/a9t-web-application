"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"

interface SiteNavbarProps {
  tagline?: string
}

export function SiteNavbar({
  tagline = "Control panel for your agent swarm",
}: Readonly<SiteNavbarProps>) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  useEffect(() => {
    let isMounted = true

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!isMounted) return
      setIsLoggedIn(!!session)
    })

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <header className="sticky top-0 z-20 bg-background/80 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between border-b px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-linear-to-tr from-primary/80 via-secondary/80 to-accent text-xs font-semibold text-primary-foreground shadow-md">
            A9T
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold tracking-tight">A9T</span>
            <span className="hidden text-[11px] text-muted-foreground sm:inline">
              {tagline}
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-3 text-sm">
          <Link
            href="/use-cases"
            className="hidden text-xs font-medium text-muted-foreground hover:text-foreground md:inline"
          >
            Use cases
          </Link>

          <Link
            href="/documentation"
            className="hidden text-xs font-medium text-muted-foreground hover:text-foreground md:inline"
          >
            Documentation
          </Link>

          <Button
            asChild
            size="sm"
            variant="outline"
            className="hidden sm:inline-flex"
          >
            <Link href={isLoggedIn ? "/room" : "/login"}>
              {isLoggedIn ? "Dashboard" : "Log in"}
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link href={isLoggedIn ? "/room" : "/signup"}>
              {isLoggedIn ? "My rooms" : "Get started"}
              <ArrowRight aria-hidden="true" className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  )
}

