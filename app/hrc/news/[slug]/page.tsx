import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, Clock } from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import HrcVisitTracker from '@/components/hrc/visit-tracker'
import ArticleBody from '@/components/hrc/article-body'
import {
  NEWS,
  NEWS_CATEGORIES,
  getNewsBySlug,
  getNewsSorted,
} from '@/lib/hrc-content/news'

type Props = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return NEWS.map((n) => ({ slug: n.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const item = getNewsBySlug(slug)
  if (!item) return { title: 'Новость не найдена' }
  return {
    title: `${item.title} | Standoff Hub`,
    description: item.summary,
  }
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params
  const item = getNewsBySlug(slug)
  if (!item) notFound()

  // Other news, freshest 3, excluding current
  const more = getNewsSorted()
    .filter((n) => n.slug !== item.slug)
    .slice(0, 3)

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-4 py-10 md:py-14 w-full">
          <Link
            href="/hrc/news"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-orange-600 mb-6 transition-colors"
          >
            <ArrowLeft size={16} />
            Все новости
          </Link>

          <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 mb-4">
            {NEWS_CATEGORIES[item.category]}
          </span>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-4 text-balance">
            {item.title}
          </h1>

          <p className="text-base md:text-lg text-slate-600 leading-relaxed mb-6 text-pretty">
            {item.summary}
          </p>

          <div className="flex items-center gap-5 text-sm text-slate-500 pb-6 mb-2 border-b border-slate-200 flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={14} />
              <time dateTime={item.publishedAt}>
                {new Date(item.publishedAt).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={14} />
              {item.readMinutes} мин. чтения
            </span>
          </div>

          <ArticleBody blocks={item.body} />
        </article>

        {more.length > 0 && (
          <section className="bg-slate-50 border-t border-slate-200">
            <div className="max-w-6xl mx-auto px-4 py-12 md:py-14">
              <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2">
                Ещё новости
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-8">
                Свежие материалы
              </h2>

              <div className="grid gap-5 md:grid-cols-3">
                {more.map((n) => (
                  <Link
                    key={n.slug}
                    href={`/hrc/news/${n.slug}`}
                    className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-orange-300 hover:shadow-lg transition-all flex flex-col"
                  >
                    <span className="inline-flex self-start px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-700 mb-3">
                      {NEWS_CATEGORIES[n.category]}
                    </span>
                    <h3 className="text-base font-semibold text-slate-900 leading-snug mb-2 group-hover:text-orange-600 transition-colors">
                      {n.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 flex-1">
                      {n.summary}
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
