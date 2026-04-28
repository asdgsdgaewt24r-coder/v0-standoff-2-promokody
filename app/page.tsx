import type { Metadata } from 'next'
import LandingSwitcher from '@/components/landing-switcher'
import { getActiveLandingCached } from '@/lib/security-toggles'

// Protections have been fully removed from the homepage on 2026-04-19
// after two domains got de-indexed by Yandex for cloaking. The homepage
// now serves ONE HTML response to every visitor (bot or human), chosen
// solely by the admin's `active_landing` setting. This is the only
// layout that passes Yandex's "same content for everyone" rule and the
// only way to keep new domains in the index long term.
//
// The protection stack (ad-bot UA filter, desktop block, datacenter
// match, IP blacklist, iPad-vs-Mac probe) still exists in /lib and is
// still wired into /reg for conversion filtering — we just no longer
// use it on the indexable surface. Do NOT reintroduce per-visitor
// branching here without discussing the indexing consequences.
//
// Live-switch (restored 2026-04-21): real browsers poll the admin's
// picked landing every 30s via <LandingSwitcher /> and hot-swap the
// rendered component without a full reload. Bots that don't execute JS
// still see the initial SSR HTML, which is identical for everyone —
// the indexing rule is preserved.
export const dynamic = 'force-dynamic'

// Уникальные мета-теги под активный лендинг. Возвращается ОДИН и тот же
// набор для всех посетителей в момент времени — правило "одинаковый HTML
// для всех" не нарушается, потому что значения зависят только от
// site_settings.active_landing.
export async function generateMetadata(): Promise<Metadata> {
  const activeLanding = await getActiveLandingCached()

  if (activeLanding === 'vault') {
    return {
      title: 'Codora — гид по мобильному геймингу',
      description:
        'Codora — независимое редакционное издание о мобильных играх. Разбираем жанры, механики и стратегии, пишем гайды для новичков и продолжающих игроков.',
      openGraph: {
        title: 'Codora — гид по мобильному геймингу',
        description:
          'Редакционные материалы о мобильных играх: разборы жанров, гайды по механикам, советы для новичков.',
        type: 'website',
        siteName: 'Codora',
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Codora — гид по мобильному геймингу',
        description:
          'Редакционные материалы о мобильных играх: разборы жанров, гайды по механикам, советы для новичков.',
      },
    }
  }

  // Для остальных лендингов оставляем глобальные мета-теги из layout.tsx
  return {}
}

export default async function Home() {
  // Single source of truth: whatever the admin picked in site_settings.
  // No UA inspection, no IP lookup, no cookie checks. Identical HTML
  // for YandexBot, AdsBot, a moderator on an iPhone, and a real user.
  const activeLanding = await getActiveLandingCached()
  return <LandingSwitcher initialLanding={activeLanding} />
}
