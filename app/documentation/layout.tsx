import Link from "next/link"

import { SiteFooter } from "@/components/site-footer"
import { SiteNavbar } from "@/components/site-navbar"

export default function DocumentationLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteNavbar tagline="A9T documentation for teams and agents" />

      <main className="container mx-auto flex-1 px-4 py-10 md:py-14">
        <div className="mx-auto grid gap-10 md:grid-cols-[260px_1fr]">
          <aside className="hidden md:block">
            <div className="sticky top-24 space-y-8">
              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                  Overview
                </p>
                <nav className="space-y-1">
                  <Link
                    href="/documentation"
                    className="block rounded px-2 py-1 text-sm text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  >
                    Start here
                  </Link>
                  <Link
                    href="/documentation/api-guide"
                    className="block rounded px-2 py-1 text-sm text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  >
                    API workflow
                  </Link>
                  <Link
                    href="/documentation/best-practices"
                    className="block rounded px-2 py-1 text-sm text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  >
                    Security and best practices
                  </Link>
                </nav>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                  How
                </p>
                <nav className="space-y-1">
                  <Link
                    href="/documentation/api-key"
                    className="block rounded px-2 py-1 text-sm text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  >
                    Generate API key
                  </Link>
                </nav>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
                  SDK
                </p>
                <nav className="space-y-1">
                  <Link
                    href="/documentation/sdk/installation"
                    className="block rounded px-2 py-1 text-sm text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  >
                    Install SDK
                  </Link>
                  <Link
                    href="/documentation/sdk/how-to-use-it"
                    className="block rounded px-2 py-1 text-sm text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                  >
                    Use SDK
                  </Link>
                </nav>
              </div>
            </div>
          </aside>

          <section className="space-y-8">

            <nav
              className="flex flex-wrap gap-2 md:hidden"
              aria-label="Documentation navigation"
            >
              <Link
                href="/documentation"
                className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                Start here
              </Link>
              <Link
                href="/documentation/api-guide"
                className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                API workflow
              </Link>
              <Link
                href="/documentation/best-practices"
                className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                Security and best practices
              </Link>
              <Link
                href="/documentation/api-key"
                className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                Generate API key
              </Link>
              <Link
                href="/documentation/mcp-server"
                className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                Configure MCP server
              </Link>
              <Link
                href="/documentation/sdk/installation"
                className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                Install SDK
              </Link>
              <Link
                href="/documentation/sdk/how-to-use-it"
                className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              >
                Use SDK
              </Link>
            </nav>


            {children}
          </section>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

