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
    <div className="min-h-screen bg-[#fafaf7] text-[#0a0a0a] font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-4 py-10 md:py-16 w-full">
          <Link
            href="/hrc/news"
            className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.18em] text-[#737373] hover:text-[#ff6b00] mb-8 transition-colors"
          >
            <ArrowLeft size={14} />
            ← Все новости
          </Link>

          <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.2em] mb-5">
            <span className="px-2 py-1 bg-[#0a0a0a] text-[#fafaf7]">
              {NEWS_CATEGORIES[item.category]}
            </span>
            <time dateTime={item.publishedAt} className="text-[#737373]">
              {new Date(item.publishedAt).toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </time>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-[#0a0a0a] leading-[0.98] tracking-tight mb-5 text-balance">
            {item.title}
          </h1>

          <p className="text-lg md:text-xl text-[#404040] leading-relaxed mb-8 text-pretty max-w-2xl">
            {item.summary}
          </p>

          <div className="flex items-center gap-x-6 gap-y-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#737373] pb-6 mb-8 border-b-2 border-[#0a0a0a] flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={12} />
              <time dateTime={item.publishedAt}>
                {new Date(item.publishedAt).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock size={12} />
              {item.readMinutes} мин чтения
            </span>
            <span className="ml-auto">SO2Guide / Редакция</span>
          </div>

          <ArticleBody blocks={item.body} />

          <div className="mt-12 pt-8 border-t-2 border-[#0a0a0a] text-[11px] font-mono uppercase tracking-[0.18em] text-[#737373]">
            Понравился материал?{' '}
            <Link href="/hrc/news" className="text-[#ff6b00] hover:underline underline-offset-4">
              ← Вернуться к ленте
            </Link>
          </div>
        </article>

        {more.length > 0 && (
          <section className="border-t-2 border-[#0a0a0a]">
            <div className="max-w-6xl mx-auto px-4 py-14 md:py-20">
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff6b00] mb-3">
                Свежее из редакции
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-[#0a0a0a] mb-10 leading-tight">
                Ещё новости
              </h2>

              <div className="grid gap-0 md:grid-cols-3 border-t-2 border-[#0a0a0a]">
                {more.map((n, i) => (
                  <Link
                    key={n.slug}
                    href={`/hrc/news/${n.slug}`}
                    className={`group block py-6 px-1 md:p-6 border-b-2 border-[#0a0a0a]/15 md:border-b-2 md:border-[#0a0a0a]/15 ${
                      i < 2 ? 'md:border-r md:border-r-[#0a0a0a]/15' : ''
                    }`}
                  >
                    <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#ff6b00] mb-3">
                      {NEWS_CATEGORIES[n.category]}
                    </div>
                    <h3 className="text-lg md:text-xl font-bold leading-snug text-[#0a0a0a] group-hover:text-[#ff6b00] transition-colors text-balance mb-2">
                      {n.title}
                    </h3>
                    <p className="text-sm text-[#525252] leading-relaxed line-clamp-2">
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
