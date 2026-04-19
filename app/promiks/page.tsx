import LandingPromocodes from '@/components/landing-promocodes'

// Direct route to the promocodes landing — bypasses the active_landing
// switcher in app/page.tsx, so /promiks always renders this content
// regardless of what's selected as the default landing in the admin.
// Used for campaigns that should always point at the promocodes catalog.
export const metadata = {
  title: 'Промокоды и скидки популярных сервисов — каталог актуальных предложений',
  description:
    'Каталог промокодов российских сервисов: маркетплейсы, доставка еды, такси, подписки, одежда и красота. Актуальные коды и скидки на повседневные покупки.',
  robots: {
    index: true,
    follow: true,
  },
}

export default function PromiksPage() {
  return <LandingPromocodes />
}
