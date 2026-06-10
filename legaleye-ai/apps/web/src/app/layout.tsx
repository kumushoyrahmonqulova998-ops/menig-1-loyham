import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'LegalEye AI - Smart Contract Review for SMEs',
  description: 'AI-powered contract analysis in 5 minutes. Save $10,000+ on legal fees.',
  keywords: 'contract review, AI legal assistant, NDA analysis, GDPR compliance',
  openGraph: {
    title: 'LegalEye AI',
    description: 'Protect your business with AI contract review',
    url: 'https://legaleye.ai',
    siteName: 'LegalEye AI',
    images: [{ url: 'https://legaleye.ai/og-image.png' }],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LegalEye AI',
    description: 'Smart contract review for modern businesses',
    images: ['https://legaleye.ai/twitter-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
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
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}
