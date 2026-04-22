import type { Metadata } from 'next'
import LandingHrc from '@/components/landing-hrc'

export const metadata: Metadata = {
  title: 'GamePortal — Информационный ресурс для геймеров',
  description: 'Актуальные гайды, тактики и обзоры для мобильных игр. Присоединяйтесь к сообществу.',
}

export default function HrcPage() {
  return <LandingHrc />
}
