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
    <div className="min-h-screen bg-[#fafaf7] text-[#0a0a0a] font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      {/* Section masthead */}
      <section className="border-b-2 border-[#0a0a0a]">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16 grid md:grid-cols-[1.6fr_1fr] gap-10 items-end">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff6b00] mb-4">
              <Tag size={14} />
              Раздел 01 / Промокоды
            </div>
            <h1 className="text-5xl md:text-7xl font-black leading-[0.95] tracking-tight text-balance mb-5">
              Каталог
              <br />
              <span className="relative inline-block">
                промокодов
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 bottom-1 h-2.5 bg-[#ff6b00] -z-0"
                />
              </span>
            </h1>
            <p className="text-base md:text-lg text-[#404040] max-w-2xl text-pretty leading-relaxed">
              {promos.length} промокодов, проверенных вручную редакцией SO2Guide.
              Используйте фильтры, чтобы найти нужную награду — голда, скин, кейс
              или ивент-бонус. Каждый код активируется в игре через меню «Магазин» → «Промокод».
            </p>
          </div>

          <aside className="border-2 border-[#0a0a0a] bg-[#fafaf7]">
            <div className="px-5 py-2.5 bg-[#0a0a0a] text-[#fafaf7] text-[10px] font-mono uppercase tracking-[0.2em]">
              Сводка раздела
            </div>
            <dl className="divide-y divide-[#0a0a0a]/15">
              <DLRow label="Всего" value={String(promos.length).padStart(2, '0')} />
              <DLRow label="Активных" value={String(activeCount).padStart(2, '0')} accent />
              <DLRow label="В архиве" value={String(promos.length - activeCount).padStart(2, '0')} />
            </dl>
          </aside>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 py-10 md:py-14 w-full flex-1">
        <PromoCatalog promos={promos} />
      </main>

      <SiteFooter />
    </div>
  )
}

function DLRow({
  label,
  value,
  accent = false,
}: {
  label: string
  value: string
  accent?: boolean
}) {
  return (
    <div className="flex items-baseline justify-between px-5 py-3">
      <dt className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#737373]">
        {label}
      </dt>
      <dd
        className={`font-mono font-bold text-2xl ${
          accent ? 'text-[#ff6b00]' : 'text-[#0a0a0a]'
        }`}
      >
        {value}
      </dd>
    </div>
  )
}
