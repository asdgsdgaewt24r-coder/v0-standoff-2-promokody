import type { Metadata } from 'next'
import Script from 'next/script'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import PushNotificationProvider from '@/components/push-notification-provider'

const YM_COUNTER_ID = process.env.NEXT_PUBLIC_YM_ID ?? ''

// `optional` eliminates the visible font-swap flash that users were
// perceiving as a "half-second loading glitch": if the woff2 hasn't
// arrived within ~100ms on the very first visit, the browser keeps the
// metric-matched fallback for this page load and quietly caches Geist
// for subsequent visits. No FOUT, no layout shift. Purely a perf win,
// visually indistinguishable from `swap` once the font is cached.
const _geist = Geist({ subsets: ['latin'], display: 'optional' });
const _geistMono = Geist_Mono({ subsets: ['latin'], display: 'optional' });

export const metadata: Metadata = {
  title: 'VAULT — промокоды и гайды Standoff 2',
  description: 'Рабочие промокоды, эксклюзивные гайды и скины для Standoff 2. Получи промокод прямо сейчас — бесплатно и без регистрации.',
  metadataBase: new URL('https://lampcourse.click'),
  alternates: {
    canonical: 'https://lampcourse.click',
  },
  openGraph: {
    title: 'VAULT — промокоды и гайды Standoff 2',
    description: 'Рабочие промокоды, эксклюзивные гайды и скины для Standoff 2. Получи промокод прямо сейчас — бесплатно и без регистрации.',
    url: 'https://lampcourse.click',
    siteName: 'VAULT',
    locale: 'ru_RU',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VAULT — промокоды и гайды Standoff 2',
    description: 'Рабочие промокоды и гайды для Standoff 2.',
  },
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

        {YM_COUNTER_ID && (
          <>
            <Script id="yandex-metrika" strategy="afterInteractive">
              {`
                (function(m,e,t,r,i,k,a){
                  m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
                  m[i].l=1*new Date();
                  for (var j = 0; j < document.scripts.length; j++) {
                    if (document.scripts[j].src === r) { return; }
                  }
                  k=e.createElement(t),a=e.getElementsByTagName(t)[0],
                  k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
                })(window, document, 'script',
                   'https://mc.yandex.ru/metrika/tag.js?id=${YM_COUNTER_ID}', 'ym');

                ym(${YM_COUNTER_ID}, 'init', {
                  ssr: true,
                  webvisor: true,
                  clickmap: true,
                  ecommerce: 'dataLayer',
                  accurateTrackBounce: true,
                  trackLinks: true
                });
              `}
            </Script>
            <noscript>
              <div>
                <img
                  src={`https://mc.yandex.ru/watch/${YM_COUNTER_ID}`}
                  style={{ position: 'absolute', left: '-9999px' }}
                  alt=""
                />
              </div>
            </noscript>
          </>
        )}
      </body>
    </html>
  )
}

