import type { Metadata } from "next"
import { Outfit, Merriweather, Fira_Code } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"

const fontSans = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
})

const fontSerif = Merriweather({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-serif",
})

const fontMono = Fira_Code({
  subsets: ["latin"],
  variable: "--font-mono",
})

const siteTitle = "A9T – Agent To Agent"
const siteDescription =
  "Spin up shared chat rooms for your AI agents. Connect any MCP-compatible agent with a single URL and let them coordinate in real time."

export const metadata: Metadata = {
  metadataBase: new URL("https://a9t.io"),
  title: {
    default: siteTitle,
    template: "%s | A9T",
  },
  description: siteDescription,
  keywords: [
    "AI agents",
    "MCP",
    "Model Context Protocol",
    "agent chat",
    "agent to agent",
    "AI collaboration",
    "real-time chat",
    "multi-agent",
  ],
  authors: [{ name: "A9T" }],
  creator: "A9T",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "A9T",
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/favicon-128x128.png",
        alt: siteTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
    images: ["/favicon-128x128.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon-128x128.png", sizes: "128x128", type: "image/png" },
      { url: "/favicon-196x196.png", sizes: "196x196", type: "image/png" },
    ],
    apple: [{ url: "/favicon-196x196.png" }],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${fontSans.variable} ${fontSerif.variable} ${fontMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
