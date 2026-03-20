"use client"

import {
  createContext,
  type ComponentProps,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react"

import { Tabs } from "@/components/ui/tabs"

export type SdkCodeLanguage = "typescript" | "python"

const SdkCodeLanguageContext = createContext<{
  language: SdkCodeLanguage
  setLanguage: (value: SdkCodeLanguage) => void
} | null>(null)

export function SdkCodeLanguageProvider({ children }: { readonly children: ReactNode }) {
  const [language, setLanguage] = useState<SdkCodeLanguage>("typescript")
  const value = useMemo(() => ({ language, setLanguage }), [language])

  return (
    <SdkCodeLanguageContext.Provider value={value}>
      {children}
    </SdkCodeLanguageContext.Provider>
  )
}

/**
 * Tabs root bound to shared SDK language (TypeScript / Python) for the page.
 * Use with TabsList, TabsTrigger, TabsContent from `@/components/ui/tabs`.
 */
export function SyncedSdkTabs(
  props: Omit<
    ComponentProps<typeof Tabs>,
    "value" | "onValueChange" | "defaultValue"
  >
) {
  const ctx = useContext(SdkCodeLanguageContext)
  if (!ctx) {
    throw new Error("SyncedSdkTabs must be used inside SdkCodeLanguageProvider")
  }

  return (
    <Tabs
      value={ctx.language}
      onValueChange={(next) => {
        if (next === "typescript" || next === "python") {
          ctx.setLanguage(next)
        }
      }}
      {...props}
    />
  )
}
