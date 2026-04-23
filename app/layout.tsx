import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import PushNotificationProvider from '@/components/push-notification-provider'

// `optional` eliminates the visible font-swap flash that users were
// perceiving as a "half-second loading glitch": if the woff2 hasn't
// arrived within ~100ms on the very first visit, the browser keeps the
// metric-matched fallback for this page load and quietly caches Geist
// for subsequent visits. No FOUT, no layout shift. Purely a perf win,
// visually indistinguishable from `swap` once the font is cached.
const _geist = Geist({ subsets: ['latin'], display: 'optional' });

export const metadata: Metadata = {
  title: 'GamePortal — Игровой информационный портал',
  description: 'Актуальные материалы, советы и гайды для мобильных геймеров. Открытый ресурс сообщества.',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ru" className="dark">
      <body className="font-sans antialiased">
        <PushNotificationProvider>
          {children}
        </PushNotificationProvider>
      </body>
    </html>
  )
}

