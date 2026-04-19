import type { Metadata } from 'next'
import LandingTopApps from '@/components/landing-topapps'

// Dedicated direct route. Always renders the top-apps landing regardless
// of site_settings.active_landing — used for direct links and ads that
// must always point to this page (e.g. Yandex.Direct creatives).
// Indexable and SEO-friendly since it's a legitimate editorial page.
export const metadata: Metadata = {
  title: 'Топ-10 мобильных приложений 2026 — обзор и рейтинги',
  description:
    'Подборка лучших мобильных приложений 2026 года. Рейтинги, категории, статистика загрузок. Независимый обзор на основе открытых данных.',
  robots: { index: true, follow: true },
}

export default function GameLend1Page() {
  return <LandingTopApps />
}
