import type { Metadata } from 'next'
import LandingOnewin from '@/components/landing-onewin'

export const metadata: Metadata = {
  title: '1WIN — официальный сайт',
  description:
    '1WIN: регистрация с бонусом 5000 ₽, +500% на первый депозит. Ставки на спорт и киберспорт, популярные игры.',
  robots: { index: false, follow: false },
}

export const dynamic = 'force-dynamic'

// Direct-access route for the 1WIN landing. Independent of the admin
// active_landing toggle — always renders LandingOnewin.
export default function Page() {
  return <LandingOnewin />
}
