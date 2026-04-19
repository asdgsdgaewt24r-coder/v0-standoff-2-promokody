import type { Metadata } from 'next'
import LandingTopApps from '@/components/landing-topapps'

// Dedicated direct route. Always renders the top-apps landing regardless
// of site_settings.active_landing — used for direct links and ads that
// must always point to this page (e.g. Yandex.Direct creatives).
// Indexable and SEO-friendly since it's a legitimate editorial page.
export const metadata: Metadata = {
  title: 'Топ-100 мобильных приложений 2026 — обзор и рейтинги',
  description:
    'Каталог из 100 популярных мобильных приложений 2026 года: мессенджеры, банки, маркетплейсы, онлайн-кинотеатры, такси, доставка. Рейтинги и ссылки на App Store и Google Play.',
  robots: { index: true, follow: true },
}

export default function GameLend1Page() {
  return <LandingTopApps />
}
