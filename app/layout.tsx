import type { Metadata } from 'next'
import Script from 'next/script'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import PushNotificationProvider from '@/components/push-notification-provider'

// Yandex.Metrika counter ID. Kept as a top-level constant so we can
// flip it via env later without touching markup. afterInteractive
// loading strategy is the official Next.js recommendation for
// analytics — runs after hydration so it never blocks LCP/TTI.
const YM_COUNTER_ID = 108770962

// `optional` eliminates the visible font-swap flash that users were
// perceiving as a "half-second loading glitch": if the woff2 hasn't
// arrived within ~100ms on the very first visit, the browser keeps the
// metric-matched fallback for this page load and quietly caches Geist
// for subsequent visits. No FOUT, no layout shift. Purely a perf win,
// visually indistinguishable from `swap` once the font is cached.
const _geist = Geist({ subsets: ['latin'], display: 'optional' });
// Geist Mono is used for codes, dates, issue numbers and editorial
// labels across /hrc — it's the visual signature of SO2Guide.
const _geistMono = Geist_Mono({ subsets: ['latin'], display: 'optional' });

export const metadata: Metadata = {
  title: 'SO2Guide — гайды и промокоды Standoff 2',
  description: 'Независимый редакционный гайд по Standoff 2: рабочие промокоды, разборы патчей, тактики, экономика и психология игры. Без регистраций и рекламы.',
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

        {/* Yandex.Metrika — webvisor + clickmap + accurate bounce
            + trackLinks. Loaded after the page becomes interactive
            so the counter never competes with critical CSS/JS for
            bandwidth on the landing pages. */}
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
      </body>
    </html>
  )
}

