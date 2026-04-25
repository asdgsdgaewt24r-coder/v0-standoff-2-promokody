import type { Metadata } from 'next'
import LandingHrc from '@/components/landing-hrc'

export const metadata: Metadata = {
  title: 'Standoff Hub — Промокоды Standoff 2, гайды и новости',
  description:
    'Каталог рабочих промокодов Standoff 2 на 2026 год. Бесплатные коды на голду, скины и кейсы. Гайды по игре, новости обновлений, тактики на картах.',
  keywords:
    'промокоды standoff 2, standoff 2 промокод, бесплатная голда standoff, скины standoff 2',
}

export default function HrcPage() {
  return <LandingHrc />
}
