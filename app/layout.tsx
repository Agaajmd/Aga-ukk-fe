import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import "./globals.css"
import { ToastContainer } from "@/components/ui/enhanced-toast"
import { AuthProvider } from "@/lib/context/auth-context"

const geist = Geist({ subsets: ["latin"] })
const geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "KosFinder - Cari Kos Terbaik",
  description: "Platform terpercaya untuk menemukan kos impianmu",
  icons: {
    icon: "/icon.svg",
  },
    // generator removed
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${geist.className} antialiased`}>
        <ToastContainer>
          <AuthProvider>
            {children}
          </AuthProvider>
        </ToastContainer>
      </body>
    </html>
  )
}
