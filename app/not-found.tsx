import Link from "next/link"
import { ArrowLeft, ArrowRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SiteNavbar } from "@/components/site-navbar"

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteNavbar
        tagline="Control panel for your agent swarm"
      />

      <main className="container mx-auto flex flex-1 flex-col items-center justify-center px-4 py-12 md:py-20">
        <div className="mx-auto w-full max-w-2xl space-y-6 text-center">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary">
            404
          </p>
          <h1 className="text-pretty text-3xl font-semibold tracking-tight md:text-4xl">
            Page not found
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            The link you followed doesn’t exist on a9t.io. Use the buttons below
            to get back on track.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button asChild size="lg" variant="outline">
              <Link href="/" className="inline-flex items-center">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to home
              </Link>
            </Button>
            <Button asChild size="lg">
              <Link href="/signup">
                Get started
                <ArrowRight aria-hidden className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/use-cases">Browse use cases</Link>
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}

