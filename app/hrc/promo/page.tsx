import type { Metadata } from 'next'
import { Tag } from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import HrcVisitTracker from '@/components/hrc/visit-tracker'
import PromoCatalog from '@/components/hrc/promo-catalog'
import { getPromoCodesSorted } from '@/lib/hrc-content/promo-codes'

export const metadata: Metadata = {
  title: 'Все промокоды Standoff 2 — каталог 2026 | SO2Guide',
  description:
    'Полный каталог рабочих промокодов Standoff 2: бесплатная голда, скины, эксклюзивные кейсы и ивент-награды. Проверено редакцией SO2Guide.',
}

export default function PromoPage() {
  const promos = getPromoCodesSorted()
  const activeCount = promos.filter(
    (p) => !p.expiresAt || new Date(p.expiresAt).getTime() >= Date.now(),
  ).length

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <section className="bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 md:py-14">
          <nav aria-label="Хлебные крошки" className="mb-4 text-xs text-slate-500">
            <ol className="flex items-center gap-1.5">
              <li>
                <a href="/hrc" className="hover:text-blue-600">Главная</a>
              </li>
              <li className="text-slate-400">/</li>
              <li className="text-slate-700">Промокоды</li>
            </ol>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-medium mb-3">
                <Tag className="h-3.5 w-3.5" />
                Каталог
              </span>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
                Все промокоды Standoff&nbsp;2
              </h1>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                {promos.length} промокодов, проверенных вручную редакцией SO2Guide.
                Используйте фильтры, чтобы найти нужную награду — голда, скин,
                кейс или ивент-бонус.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Stat label="Всего" value={promos.length} />
              <Stat label="Активных" value={activeCount} accent />
              <Stat label="В архиве" value={promos.length - activeCount} />
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10 md:py-12 w-full flex-1">
        <PromoCatalog promos={promos} />
      </main>

      <SiteFooter />
    </div>
  )
}

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string
  value: number
  accent?: boolean
}) {
  return (
    <div className="rounded-md border border-slate-200 bg-white px-4 py-2.5 min-w-[100px]">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={'text-xl font-bold ' + (accent ? 'text-blue-600' : 'text-slate-900')}>
        {value}
      </div>
    </div>
  )
}
