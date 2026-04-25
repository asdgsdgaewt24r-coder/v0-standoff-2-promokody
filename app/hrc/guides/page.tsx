import type { Metadata } from 'next'
import Link from 'next/link'
import { Clock } from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import HrcVisitTracker from '@/components/hrc/visit-tracker'
import { GUIDES, TOPICS, DIFFICULTIES } from '@/lib/hrc-content/guides'

export const metadata: Metadata = {
  title: 'Гайды Standoff 2 — обучение, тактика, прицел | Standoff Hub',
  description:
    'Сборник гайдов по Standoff 2: тренировка прицела, контроль отдачи, тактики на картах, экономика и психология. От новичка до профи.',
}

export default function GuidesListPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <section className="border-b border-slate-200 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
          <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2">
            Гайды
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3 text-balance">
            Прокачай игру в Standoff 2
          </h1>
          <p className="text-base md:text-lg text-slate-600 max-w-3xl text-pretty">
            {GUIDES.length} подробных гайдов по всем аспектам игры. Конкретные
            техники, которые работают, и пошаговые тренировки от опытных игроков.
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 py-10 md:py-12 w-full flex-1">
        <div className="grid gap-6 md:grid-cols-2">
          {GUIDES.map((guide) => {
            const diff = DIFFICULTIES[guide.difficulty]
            return (
              <Link
                key={guide.slug}
                href={`/hrc/guides/${guide.slug}`}
                className="group bg-white border border-slate-200 rounded-2xl p-6 hover:border-orange-300 hover:shadow-lg transition-all flex flex-col"
              >
                <div className="flex items-center gap-2 mb-3 flex-wrap">
                  <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                    {TOPICS[guide.topic]}
                  </span>
                  <span
                    className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium"
                    style={{
                      backgroundColor: diff.color + '15',
                      color: diff.color,
                    }}
                  >
                    {diff.label}
                  </span>
                </div>

                <h2 className="text-xl font-semibold text-slate-900 leading-snug mb-2 group-hover:text-orange-600 transition-colors text-balance">
                  {guide.title}
                </h2>

                <p className="text-sm text-slate-600 leading-relaxed flex-1 mb-4">
                  {guide.summary}
                </p>

                <div className="text-xs text-slate-500 pt-4 border-t border-slate-100 flex items-center gap-1.5">
                  <Clock size={12} />
                  {guide.readMinutes} мин. чтения
                </div>
              </Link>
            )
          })}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
