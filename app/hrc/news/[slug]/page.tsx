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
    title: `${item.title} | SO2Guide`,
    description: item.summary,
  }
}

export default async function NewsDetailPage({ params }: Props) {
  const { slug } = await params
  const item = getNewsBySlug(slug)
  if (!item) notFound()

  const more = getNewsSorted()
    .filter((n) => n.slug !== item.slug)
    .slice(0, 3)

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <main className="flex-1">
        <article className="mx-auto max-w-3xl px-4 sm:px-6 py-10 md:py-14 w-full">
          <Link
            href="/hrc/news"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Все новости
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="inline-flex items-center rounded-full bg-blue-50 text-blue-700 px-2.5 py-1 text-xs font-medium">
              {NEWS_CATEGORIES[item.category]}
            </span>
            <time dateTime={item.publishedAt} className="text-xs text-slate-500">
              {new Date(item.publishedAt).toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </time>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-4 text-balance">
            {item.title}
          </h1>

          <p className="text-base md:text-lg text-slate-600 leading-relaxed mb-6 text-pretty">
            {item.summary}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500 pb-6 mb-8 border-b border-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              <time dateTime={item.publishedAt}>
                {new Date(item.publishedAt).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {item.readMinutes} мин чтения
            </span>
            <span className="ml-auto text-slate-400">SO2Guide</span>
          </div>

          <ArticleBody blocks={item.body} />

          <div className="mt-10 pt-6 border-t border-slate-200 text-sm text-slate-500">
            Понравился материал?{' '}
            <Link href="/hrc/news" className="text-blue-600 hover:text-blue-700 font-medium">
              Вернуться к ленте новостей →
            </Link>
          </div>
        </article>

        {more.length > 0 && (
          <section className="bg-slate-50 border-t border-slate-200">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 md:py-14">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-8">
                Другие новости
              </h2>

              <div className="grid gap-5 md:grid-cols-3">
                {more.map((n) => (
                  <Link
                    key={n.slug}
                    href={`/hrc/news/${n.slug}`}
                    className="group block rounded-lg border border-slate-200 bg-white p-5 hover:shadow-md hover:border-slate-300 transition-all"
                  >
                    <div className="text-xs font-medium text-blue-700 mb-2">
                      {NEWS_CATEGORIES[n.category]}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 leading-snug text-balance mb-1.5 group-hover:text-blue-600 transition-colors">
                      {n.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed line-clamp-2">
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
