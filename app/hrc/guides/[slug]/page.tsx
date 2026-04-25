import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Clock } from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import HrcVisitTracker from '@/components/hrc/visit-tracker'
import ArticleBody from '@/components/hrc/article-body'
import {
  DIFFICULTIES,
  GUIDES,
  TOPICS,
  getGuideBySlug,
} from '@/lib/hrc-content/guides'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const guide = getGuideBySlug(slug)
  if (!guide) return { title: 'Гайд не найден' }
  return {
    title: `${guide.title} | Standoff Hub`,
    description: guide.summary,
  }
}

export default async function GuideDetailPage({ params }: Props) {
  const { slug } = await params
  const guide = getGuideBySlug(slug)
  if (!guide) notFound()

  const diff = DIFFICULTIES[guide.difficulty]

  // Same-topic guides for the "Read more" block
  const related = GUIDES.filter(
    (g) => g.topic === guide.topic && g.slug !== guide.slug,
  ).slice(0, 3)

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-4 py-10 md:py-14 w-full">
          <Link
            href="/hrc/guides"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-orange-600 mb-6 transition-colors"
          >
            <ArrowLeft size={16} />
            Все гайды
          </Link>

          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
              {TOPICS[guide.topic]}
            </span>
            <span
              className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium"
              style={{ backgroundColor: diff.color + '15', color: diff.color }}
            >
              {diff.label}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-4 text-balance">
            {guide.title}
          </h1>

          <p className="text-base md:text-lg text-slate-600 leading-relaxed mb-6 text-pretty">
            {guide.summary}
          </p>

          <div className="flex items-center gap-5 text-sm text-slate-500 pb-6 mb-2 border-b border-slate-200 flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} />
              {guide.readMinutes} мин. чтения
            </span>
          </div>

          <ArticleBody blocks={guide.body} />
        </article>

        {related.length > 0 && (
          <section className="bg-slate-50 border-t border-slate-200">
            <div className="max-w-6xl mx-auto px-4 py-12 md:py-14">
              <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2">
                По теме
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-8">
                Ещё гайды по «{TOPICS[guide.topic]}»
              </h2>

              <div className="grid gap-5 md:grid-cols-3">
                {related.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/hrc/guides/${g.slug}`}
                    className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-orange-300 hover:shadow-lg transition-all flex flex-col"
                  >
                    <h3 className="text-base font-semibold text-slate-900 leading-snug mb-2 group-hover:text-orange-600 transition-colors">
                      {g.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 flex-1">
                      {g.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
    </div>
  )
}
