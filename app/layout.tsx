import type React from "react"
import type { Metadata, Viewport } from "next"
import { Inter, Orbitron } from "next/font/google"
import "./globals.css"
import Navbar from "@/components/navbar"
import { ThemeProvider } from "@/components/theme-provider"
import ScrollToTop from "@/components/scroll-to-top"
import { SeasonalEffects } from "@/components/global/seasonal-effects"
import { LiveChatWidget } from "@/components/global/live-chat-widget"
import { Toaster } from "@/components/ui/sonner"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  // Orbitron is a variable font: omitting `weight` ships one file covering 400-900
  // instead of six separate static weight files.
  display: "swap",
})

export const metadata: Metadata = {
  title: "Levi | Developer & Designer",
  description: "Professional portfolio showcasing my work and skills"
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
    { media: "(prefers-color-scheme: light)", color: "#000000" },
  ],
}

import { auth } from "@/auth"

import { getSeasonalSettings } from "@/actions/seasonal-settings"
import { getChatSettings } from "@/actions/chat-settings"
import { getRoles } from "@/actions/roles"
import { getRecentMessages } from "@/actions/chat"


export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  // All independent - fetch in parallel instead of 4 sequential round-trips
  const [session, seasonalSettings, chatSettings, initialMessages, roles] = await Promise.all([
    auth(),
    getSeasonalSettings(),
    getChatSettings(),
    getRecentMessages(),
    getRoles(),
  ])

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${orbitron.variable} font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
          <ScrollToTop />
          <Navbar user={session?.user} seasonalSettings={seasonalSettings} />
          <SeasonalEffects config={seasonalSettings} />
          <LiveChatWidget
            user={session?.user}
            config={chatSettings}
            initialMessages={initialMessages}
            initialRoles={roles}
          />
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
