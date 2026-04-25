import type { Metadata } from 'next'
import Link from 'next/link'
import { Newspaper, ArrowRight, Clock } from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import HrcVisitTracker from '@/components/hrc/visit-tracker'
import { getNewsSorted, NEWS_CATEGORIES } from '@/lib/hrc-content/news'

export const metadata: Metadata = {
  title: 'Новости Standoff 2 — обновления, патчи, турниры | SO2Guide',
  description:
    'Свежие новости Standoff 2: обзор обновлений, разбор патчей, анонсы турниров и ивентов. Самое важное, что происходит в игре, без воды.',
}

export default function NewsListPage() {
  const news = getNewsSorted()
  // Featured "lead" — top story rendered as a hero card.
  const [lead, ...rest] = news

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
              <li className="text-slate-700">Новости</li>
            </ol>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-medium mb-3">
            <Newspaper className="h-3.5 w-3.5" />
            Лента новостей
          </span>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
            Что нового в Standoff&nbsp;2
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-2xl">
            Обновления, патчи, ивенты, турниры и разборы от опытных игроков.
            Каждая новость — короткий, но насыщенный текст без копипаста с
            официальных каналов.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-10 md:py-12 w-full flex-1">
        {/* LEAD — featured top story */}
        {lead && (
          <Link
            href={`/hrc/news/${lead.slug}`}
            className="group block rounded-lg border border-slate-200 bg-white p-6 md:p-8 mb-10 hover:shadow-md hover:border-slate-300 transition-all"
          >
            <div className="flex flex-wrap items-center gap-2 mb-4 text-xs">
              <span className="inline-flex items-center rounded-full bg-blue-600 text-white px-2.5 py-1 font-medium">
                Главная новость
              </span>
              <span className="inline-flex items-center rounded-full bg-blue-50 text-blue-700 px-2.5 py-0.5 font-medium">
                {NEWS_CATEGORIES[lead.category]}
              </span>
              <time dateTime={lead.publishedAt} className="text-slate-500">
                {new Date(lead.publishedAt).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </time>
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors leading-tight text-balance mb-3">
              {lead.title}
            </h2>
            <p className="text-base text-slate-600 leading-relaxed max-w-3xl">
              {lead.summary}
            </p>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-blue-600">
              Читать полностью
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        )}

        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          Все новости
          <span className="ml-2 text-sm text-slate-500 font-normal">
            ({rest.length})
          </span>
        </h2>

        <ul className="grid gap-5 md:grid-cols-2">
          {rest.map((item) => (
            <li key={item.slug}>
              <Link
                href={`/hrc/news/${item.slug}`}
                className="group block rounded-lg border border-slate-200 bg-white p-5 hover:shadow-md hover:border-slate-300 transition-all h-full"
              >
                <div className="flex flex-wrap items-center gap-2 mb-2.5 text-xs">
                  <span className="inline-flex items-center rounded-full bg-blue-50 text-blue-700 px-2 py-0.5 font-medium">
                    {NEWS_CATEGORIES[item.category]}
                  </span>
                  <time dateTime={item.publishedAt} className="text-slate-500">
                    {new Date(item.publishedAt).toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'long',
                    })}
                  </time>
                  <span className="ml-auto inline-flex items-center gap-1 text-slate-500">
                    <Clock className="h-3 w-3" />
                    {item.readMinutes} мин
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug text-balance mb-1.5">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                  {item.summary}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </main>

      <SiteFooter />
    </div>
  )
}
