import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'MediMantra - Global Healthcare Platform',
  description: 'Enterprise-ready healthcare platform with FHIR, blockchain, and AI integration',
  keywords: ['healthcare', 'FHIR', 'blockchain', 'AI', 'medical records', 'telehealth'],
  authors: [{ name: 'MediMantra Team' }],
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#3b82f6',
  openGraph: {
    title: 'MediMantra - Global Healthcare Platform',
    description: 'Enterprise-ready healthcare platform with FHIR, blockchain, and AI integration',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'MediMantra - Global Healthcare Platform',
    description: 'Enterprise-ready healthcare platform with FHIR, blockchain, and AI integration',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#22c55e',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}
