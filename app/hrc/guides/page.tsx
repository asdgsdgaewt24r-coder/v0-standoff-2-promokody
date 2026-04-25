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

// Group guides by topic for the editorial "issue contents" layout.
// We deliberately keep this on the server so the page is fully static
// and SEO-friendly with no client JS needed for navigation.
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
    <div className="min-h-screen bg-[#fafaf7] text-[#0a0a0a] font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <section className="border-b-2 border-[#0a0a0a]">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff6b00] mb-4">
            <BookOpen size={14} />
            Раздел 03 / Гайды
          </div>
          <h1 className="text-5xl md:text-7xl font-black leading-[0.95] tracking-tight text-balance max-w-4xl">
            Прокачай игру{' '}
            <span className="relative inline-block">
              на ранг выше
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 bottom-1 h-2.5 bg-[#ff6b00] -z-0"
              />
            </span>
          </h1>
          <p className="mt-5 text-base md:text-lg text-[#404040] max-w-2xl text-pretty leading-relaxed">
            {GUIDES.length} подробных гайдов по всем аспектам игры — от
            тренировки прицела и контроля отдачи до управления экономикой
            и психологии в важных матчах. Конкретные техники, которые работают.
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 py-12 md:py-16 w-full flex-1">
        {groups.map(([topic, items]) => (
          <section key={topic} className="mb-14 last:mb-0">
            <div className="flex items-baseline justify-between border-b-2 border-[#0a0a0a] pb-3 mb-6">
              <h2 className="text-2xl md:text-3xl font-black text-[#0a0a0a] tracking-tight">
                {TOPICS[topic]}
              </h2>
              <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#737373]">
                {String(items.length).padStart(2, '0')} материала
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              {items.map((guide, i) => {
                const diff = DIFFICULTIES[guide.difficulty]
                return (
                  <Link
                    key={guide.slug}
                    href={`/hrc/guides/${guide.slug}`}
                    className="group flex gap-5 p-5 border-2 border-[#0a0a0a] bg-[#fafaf7] hover:bg-[#0a0a0a] hover:text-[#fafaf7] transition-colors"
                  >
                    <div className="flex-shrink-0 w-14 text-right">
                      <div className="font-mono text-3xl md:text-4xl font-black text-[#ff6b00] leading-none">
                        {String(i + 1).padStart(2, '0')}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.18em] mb-2">
                        <span style={{ color: diff.color }}>{diff.label}</span>
                        <span className="opacity-60 ml-auto inline-flex items-center gap-1">
                          <Clock size={10} />
                          {guide.readMinutes} мин
                        </span>
                      </div>
                      <h3 className="text-lg md:text-xl font-bold leading-snug text-balance mb-1.5 group-hover:text-[#ff6b00] transition-colors">
                        {guide.title}
                      </h3>
                      <p className="text-sm leading-relaxed line-clamp-2 opacity-80">
                        {guide.summary}
                      </p>
                    </div>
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
