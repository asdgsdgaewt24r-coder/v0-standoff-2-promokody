import type { Metadata } from 'next'
import Link from 'next/link'
import { Newspaper, ArrowRight } from 'lucide-react'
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
  // The featured "lead" — top story rendered as an oversized panel.
  const [lead, ...rest] = news

  return (
    <div className="min-h-screen bg-[#fafaf7] text-[#0a0a0a] font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <section className="border-b-2 border-[#0a0a0a]">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff6b00] mb-4">
            <Newspaper size={14} />
            Раздел 02 / Новости
          </div>
          <h1 className="text-5xl md:text-7xl font-black leading-[0.95] tracking-tight text-balance max-w-4xl">
            Что происходит
            <br />
            <span className="relative inline-block">
              в Standoff&nbsp;2
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 bottom-1 h-2.5 bg-[#ff6b00] -z-0"
              />
            </span>
          </h1>
          <p className="mt-5 text-base md:text-lg text-[#404040] max-w-2xl text-pretty leading-relaxed">
            Обновления, патчи, ивенты, турниры и разборы от опытных игроков.
            Каждая новость — короткий, но насыщенный текст без копипаста с
            официальных каналов.
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 py-12 md:py-16 w-full flex-1">
        {/* LEAD — front-page hero story */}
        {lead && (
          <Link
            href={`/hrc/news/${lead.slug}`}
            className="group block border-2 border-[#0a0a0a] bg-[#0a0a0a] text-[#fafaf7] p-8 md:p-12 mb-12 transition-colors hover:bg-[#ff6b00] hover:text-[#0a0a0a]"
          >
            <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.2em] mb-5">
              <span className="px-2 py-1 bg-[#ff6b00] text-[#0a0a0a] font-bold group-hover:bg-[#0a0a0a] group-hover:text-[#ff6b00]">
                ★ Главная новость
              </span>
              <span className="opacity-70">{NEWS_CATEGORIES[lead.category]}</span>
              <time dateTime={lead.publishedAt} className="opacity-70 ml-auto">
                {new Date(lead.publishedAt).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </time>
            </div>
            <h2 className="text-3xl md:text-5xl font-black leading-tight tracking-tight text-balance mb-4">
              {lead.title}
            </h2>
            <p className="text-base md:text-lg leading-relaxed max-w-3xl opacity-90">
              {lead.summary}
            </p>
            <span className="mt-6 inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.18em]">
              Читать дальше
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        )}

        <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#737373] mb-4 pb-3 border-b-2 border-[#0a0a0a]">
          Архив — {String(rest.length).padStart(2, '0')} материалов
        </div>

        <ul className="grid gap-0 md:grid-cols-2">
          {rest.map((item, i) => (
            <li
              key={item.slug}
              className={`border-b border-[#0a0a0a]/15 ${
                // Add a subtle vertical divider between columns on desktop
                i % 2 === 0 ? 'md:border-r md:border-r-[#0a0a0a]/15 md:pr-6' : 'md:pl-6'
              }`}
            >
              <Link
                href={`/hrc/news/${item.slug}`}
                className="group flex flex-col gap-3 py-6"
              >
                <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.18em]">
                  <span className="text-[#ff6b00]">
                    {NEWS_CATEGORIES[item.category]}
                  </span>
                  <time dateTime={item.publishedAt} className="text-[#737373]">
                    {new Date(item.publishedAt).toLocaleDateString('ru-RU', {
                      day: 'numeric',
                      month: 'long',
                    })}
                  </time>
                  <span className="text-[#737373] ml-auto">
                    {item.readMinutes} мин
                  </span>
                </div>
                <h3 className="text-xl md:text-2xl font-bold leading-tight text-[#0a0a0a] group-hover:text-[#ff6b00] transition-colors text-balance">
                  {item.title}
                </h3>
                <p className="text-sm text-[#525252] leading-relaxed line-clamp-2">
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
