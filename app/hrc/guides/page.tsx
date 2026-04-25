import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, Clock } from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import HrcVisitTracker from '@/components/hrc/visit-tracker'
import { GUIDES, TOPICS, DIFFICULTIES, type Guide } from '@/lib/hrc-content/guides'

export const metadata: Metadata = {
  title: 'Гайды Standoff 2 — обучение, тактика, прицел | SO2Guide',
  description:
    'Сборник гайдов SO2Guide по Standoff 2: тренировка прицела, контроль отдачи, тактики на картах, экономика и психология. От новичка до профи.',
}

// Group guides by topic for the "table of contents" layout. Server-only
// so the page is fully static and SEO-friendly.
function groupByTopic(): Array<[Guide['topic'], Guide[]]> {
  const map = new Map<Guide['topic'], Guide[]>()
  for (const g of GUIDES) {
    const list = map.get(g.topic)
    if (list) list.push(g)
    else map.set(g.topic, [g])
  }
  return Array.from(map.entries())
}

export default function GuidesListPage() {
  const groups = groupByTopic()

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
              <li className="text-slate-700">Гайды</li>
            </ol>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-medium mb-3">
            <BookOpen className="h-3.5 w-3.5" />
            Обучение
          </span>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
            Гайды по Standoff&nbsp;2
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-2xl">
            {GUIDES.length} подробных материалов по всем аспектам игры — от
            тренировки прицела и контроля отдачи до управления экономикой и
            психологии в важных матчах.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10 md:py-12 w-full flex-1">
        {groups.map(([topic, items]) => (
          <section key={topic} className="mb-12 last:mb-0">
            <div className="flex items-baseline justify-between border-b border-slate-200 pb-3 mb-6">
              <h2 className="text-xl md:text-2xl font-bold text-slate-900">
                {TOPICS[topic]}
              </h2>
              <span className="text-sm text-slate-500">
                {items.length}{' '}
                {items.length === 1
                  ? 'материал'
                  : items.length < 5
                    ? 'материала'
                    : 'материалов'}
              </span>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {items.map((guide) => {
                const diff = DIFFICULTIES[guide.difficulty]
                return (
                  <Link
                    key={guide.slug}
                    href={`/hrc/guides/${guide.slug}`}
                    className="group block rounded-lg border border-slate-200 bg-white p-5 hover:shadow-md hover:border-slate-300 transition-all"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-2.5 text-xs">
                      <span
                        className="inline-flex items-center rounded-full px-2 py-0.5 font-medium"
                        style={{
                          backgroundColor: diff.color + '15',
                          color: diff.color,
                        }}
                      >
                        {diff.label}
                      </span>
                      <span className="ml-auto inline-flex items-center gap-1 text-slate-500">
                        <Clock className="h-3 w-3" />
                        {guide.readMinutes} мин
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug text-balance mb-1.5">
                      {guide.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {guide.summary}
                    </p>
                  </Link>
                )
              })}
            </div>
          </section>
        ))}
      </main>

      <SiteFooter />
    </div>
  )
}
