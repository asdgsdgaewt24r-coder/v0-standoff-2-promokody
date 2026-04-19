import LandingPromo from '@/components/landing-promo'
import LandingKnife from '@/components/landing-knife'
import LandingKnife2 from '@/components/landing-knife2'
import LandingLandl from '@/components/landing-landl'
import LandingKnifeDirect from '@/components/landing-knife-direct'
import LandingPromocodes from '@/components/landing-promocodes'
import LandingTopApps from '@/components/landing-topapps'
import LandingOnewin from '@/components/landing-onewin'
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
export const dynamic = 'force-dynamic'

function renderLanding(landing: string) {
  if (landing === 'knife') return <LandingKnife />
  if (landing === 'knife2') return <LandingKnife2 />
  if (landing === 'landl') return <LandingLandl />
  if (landing === 'knife111') return <LandingKnifeDirect />
  if (landing === 'promocodes') return <LandingPromocodes />
  if (landing === 'gamelend1') return <LandingTopApps />
  if (landing === 'onewin') return <LandingOnewin />
  return <LandingPromo />
}

export default async function Home() {
  // Single source of truth: whatever the admin picked in site_settings.
  // No UA inspection, no IP lookup, no cookie checks. Identical HTML
  // for YandexBot, AdsBot, a moderator on an iPhone, and a real user.
  const activeLanding = await getActiveLandingCached()
  return renderLanding(activeLanding)
}
