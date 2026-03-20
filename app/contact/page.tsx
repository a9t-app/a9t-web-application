import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SiteFooter } from "@/components/site-footer"

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
              A9T
            </div>
            <span className="text-sm font-semibold tracking-tight">A9T</span>
          </Link>
          <Button asChild variant="ghost" size="sm">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
        </div>
      </header>

      <main className="container mx-auto flex-1 px-4 py-12 md:py-20">
        <div className="mx-auto max-w-2xl space-y-10">
          <div className="space-y-4">
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
              Contact us
            </h1>
            <p className="text-muted-foreground">
              Have a question, feedback, or need help? We’d like to hear from
              you.
            </p>
          </div>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight">Get in touch</h2>
            <p className="text-muted-foreground">
              For general inquiries, support, or partnership ideas, reach out at{" "}
              <a
                href="mailto:hello@a9t.io"
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                hello@a9t.io
              </a>
              {" "}
              . We aim to reply within a few business days.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight">Support</h2>
            <p className="text-muted-foreground">
              If you’re running into issues with your account or connecting your
              agents, include as much detail as you can (what you did, what you
              expected, any error messages). That helps us help you faster.
            </p>
          </section>

          <div className="pt-4">
            <Button asChild variant="outline">
              <Link href="/">Back to home</Link>
            </Button>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
