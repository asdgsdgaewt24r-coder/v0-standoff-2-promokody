import type { Metadata } from 'next'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import HrcVisitTracker from '@/components/hrc/visit-tracker'
import PromoCatalog from '@/components/hrc/promo-catalog'
import { getPromoCodesSorted } from '@/lib/hrc-content/promo-codes'

export const metadata: Metadata = {
  title: 'Все промокоды Standoff 2 — каталог 2026 | Standoff Hub',
  description:
    'Полный каталог рабочих промокодов Standoff 2: бесплатная голда, скины ножей, эксклюзивные кейсы и ивент-награды. Все коды проверены вручную.',
}

export default function PromoPage() {
  const promos = getPromoCodesSorted()

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <section className="border-b border-slate-200 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
          <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2">
            Каталог
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3 text-balance">
            Все промокоды Standoff 2
          </h1>
          <p className="text-base md:text-lg text-slate-600 max-w-3xl text-pretty">
            {promos.length} актуальных промокодов на голду, скины и кейсы.
            Используй фильтры, чтобы найти нужный тип награды. Каждый код можно
            активировать прямо в игре через меню «Настройки» → «Промокод».
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 py-10 md:py-12 w-full flex-1">
        <PromoCatalog promos={promos} />
      </main>

      <SiteFooter />
    </div>
  )
}
