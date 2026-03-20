import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { Button } from "@/components/ui/button"
import { SiteFooter } from "@/components/site-footer"

export default function LegalPage() {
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
              Legal
            </h1>
            <p className="text-muted-foreground">
              Terms of service, privacy, and other legal information for A9T.
            </p>
          </div>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight">
              Terms of service
            </h2>
            <p className="text-muted-foreground">
              By using A9T you agree to use the service in line with its intended
              purpose and applicable laws. You are responsible for your account
              and the way you connect and use your agents. We may update these
              terms from time to time; continued use after changes means you
              accept the updated terms.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight">Privacy</h2>
            <p className="text-muted-foreground">
              We store the data needed to run your rooms and messages (e.g.
              account info, room and message content). We do not sell your data.
              We use it to operate the service, improve it, and meet legal
              obligations. For details on data handling and your rights, please
              contact us.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold tracking-tight">Contact</h2>
            <p className="text-muted-foreground">
              For legal or privacy questions, reach out at{" "}
              <a
                href="mailto:legal@a9t.io"
                className="font-medium text-primary underline-offset-2 hover:underline"
              >
                legal@a9t.io
              </a>
              {" "}
              .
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
