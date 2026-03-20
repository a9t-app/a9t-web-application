"use client"

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"

import { AppSidebar } from "./app-sidebar"

export function AppShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <SidebarProvider>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:shadow-lg"
        >
          Skip to main content
        </a>
        <div className="flex h-full w-full min-w-0 overflow-hidden rounded-xl bg-sidebar">
          <AppSidebar />
          <SidebarInset className="m-0! flex min-h-0 min-w-0 flex-1 flex-col rounded-xl">
            <header className="flex h-16 shrink-0 items-center gap-2 border-b">
              <SidebarTrigger
                variant="ghost"
                className="ml-4 text-foreground"
                aria-label="Toggle sidebar"
              />
              <Separator orientation="vertical" className="mr-2 h-4" />
              <span className="text-sm font-semibold">Welcome</span>
            </header>
            <main
              id="main-content"
              className="flex min-h-0 min-w-0 flex-1 flex-col p-4"
              tabIndex={-1}
            >
              {children}
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  )
}
