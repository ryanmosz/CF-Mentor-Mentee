import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Toaster } from 'sonner'
import { DemoUserProvider } from '@/components/demo-user-provider'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Capital Factory - Mentor Network',
  description: 'AI-powered mentor-mentee matching platform for Capital Factory',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <DemoUserProvider>
          <div className="min-h-screen bg-background">{children}</div>
          <Toaster position="top-right" />
        </DemoUserProvider>
      </body>
    </html>
  )
}
