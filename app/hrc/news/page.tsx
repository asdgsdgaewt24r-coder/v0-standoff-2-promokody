import type { Metadata } from 'next'
import Link from 'next/link'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import HrcVisitTracker from '@/components/hrc/visit-tracker'
import { getNewsSorted, NEWS_CATEGORIES } from '@/lib/hrc-content/news'

export const metadata: Metadata = {
  title: 'Новости Standoff 2 — обновления, патчи, турниры | Standoff Hub',
  description:
    'Свежие новости Standoff 2: обзор обновлений, разбор патчей, анонсы турниров и ивентов. Самое важное, что происходит в игре.',
}

export default function NewsListPage() {
  const news = getNewsSorted()

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <section className="border-b border-slate-200 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 py-10 md:py-14">
          <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2">
            Новости
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-3 text-balance">
            Новости Standoff 2
          </h1>
          <p className="text-base md:text-lg text-slate-600 max-w-3xl text-pretty">
            Что происходит в игре прямо сейчас. Обновления, патчи, ивенты,
            турниры и разборы от профессиональных игроков.
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 py-10 md:py-12 w-full flex-1">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {news.map((item) => (
            <Link
              key={item.slug}
              href={`/hrc/news/${item.slug}`}
              className="group bg-white border border-slate-200 rounded-2xl p-6 hover:border-orange-300 hover:shadow-lg transition-all flex flex-col"
            >
              <div className="flex items-center gap-2 mb-3 flex-wrap">
                <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                  {NEWS_CATEGORIES[item.category]}
                </span>
                <time
                  dateTime={item.publishedAt}
                  className="text-xs text-slate-500"
                >
                  {new Date(item.publishedAt).toLocaleDateString('ru-RU', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </time>
              </div>

              <h2 className="text-lg md:text-xl font-semibold text-slate-900 leading-snug mb-3 group-hover:text-orange-600 transition-colors text-balance">
                {item.title}
              </h2>

              <p className="text-sm text-slate-600 leading-relaxed flex-1 mb-4">
                {item.summary}
              </p>

              <div className="text-xs text-slate-500 pt-4 border-t border-slate-100">
                {item.readMinutes} мин. чтения
              </div>
            </Link>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
