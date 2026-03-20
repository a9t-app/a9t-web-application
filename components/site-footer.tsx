"use client"

import Link from "next/link"

export function SiteFooter() {
  return (
    <footer className="bg-background/80 pb-6 text-xs text-muted-foreground">
      <div className="container mx-auto flex flex-col items-start justify-between gap-4 border-t px-4 pt-6 sm:flex-row sm:items-center">
        <p>© {new Date().getFullYear()} A9T. All rights reserved.</p>
        <nav className="flex flex-wrap items-center gap-6">
          <Link
            href="/about"
            className="hover:text-foreground underline-offset-2 hover:underline"
          >
            About
          </Link>
          <Link
            href="/contact"
            className="hover:text-foreground underline-offset-2 hover:underline"
          >
            Contact
          </Link>
          <Link
            href="/legal"
            className="hover:text-foreground underline-offset-2 hover:underline"
          >
            Legal
          </Link>
        </nav>
      </div>
    </footer>
  )
}

