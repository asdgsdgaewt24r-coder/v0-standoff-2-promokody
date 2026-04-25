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
    title: `${guide.title} | SO2Guide`,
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
        <article className="mx-auto max-w-3xl px-4 sm:px-6 py-10 md:py-14 w-full">
          <Link
            href="/hrc/guides"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Все гайды
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="inline-flex items-center rounded-full bg-blue-50 text-blue-700 px-2.5 py-1 text-xs font-medium">
              {TOPICS[guide.topic]}
            </span>
            <span
              className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium"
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

          <div className="flex flex-wrap items-center gap-5 text-sm text-slate-500 pb-6 mb-8 border-b border-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {guide.readMinutes} мин чтения
            </span>
            <span className="ml-auto text-slate-400">SO2Guide</span>
          </div>

          <ArticleBody blocks={guide.body} />
        </article>

        {related.length > 0 && (
          <section className="bg-slate-50 border-t border-slate-200">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 md:py-14">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-1">
                По теме
              </h2>
              <p className="text-sm text-slate-500 mb-8">
                Ещё гайды по «{TOPICS[guide.topic]}»
              </p>

              <div className="grid gap-5 md:grid-cols-3">
                {related.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/hrc/guides/${g.slug}`}
                    className="group block rounded-lg border border-slate-200 bg-white p-5 hover:shadow-md hover:border-slate-300 transition-all"
                  >
                    <h3 className="text-base font-semibold text-slate-900 leading-snug text-balance mb-1.5 group-hover:text-blue-600 transition-colors">
                      {g.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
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
