'use client'

import Link from 'next/link'
import { ArrowRight, Newspaper, BookOpen, Tag } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import PromoCard from '@/components/hrc/promo-card'
import { getPromoCodesSorted } from '@/lib/hrc-content/promo-codes'
import { getNewsSorted, NEWS_CATEGORIES } from '@/lib/hrc-content/news'
import { GUIDES, TOPICS, DIFFICULTIES } from '@/lib/hrc-content/guides'

/**
 * SO2Guide — main /hrc landing.
 *
 * Layout (mobile-first, ~80% of our traffic):
 *   1. Editorial hero — oversized headline, "front-page issue" feel,
 *      live counters in mono-cap chrome
 *   2. Promo strip — 3 freshest cards with reveal/copy
 *   3. How activation works — 3 numbered editorial steps
 *   4. News + Guides split — two columns, latest from each section
 *   5. CTA slab — black panel pointing at the full /hrc/promo catalog
 *
 * Tracking: useAnalytics('hrc') here registers the `visit` event.
 * Each PromoCard fires `trackClick()` on reveal, so the Yandex
 * placement / yclid funnel sees a click whenever a user actually
 * grabs a code — same conversion definition as on knife/sub landings.
 */
export default function LandingHrc() {
  useAnalytics('hrc')

  const allPromos = getPromoCodesSorted()
  const topPromos = allPromos.slice(0, 3)
  const latestNews = getNewsSorted().slice(0, 4)
  const featuredGuides = GUIDES.slice(0, 4)

  // Today's date in the editorial issue line — locale-correct date for
  // RU. Computed at render so the hero never shows a stale "today".
  const today = new Date().toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="min-h-screen bg-[#fafaf7] text-[#0a0a0a] font-sans flex flex-col">
      <SiteHeader />

      {/* HERO — editorial front page ──────────────────────────────── */}
      <section className="relative border-b-2 border-[#0a0a0a] overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 py-10 md:py-16 grid md:grid-cols-[1.6fr_1fr] gap-10 md:gap-16 items-end">
          <div>
            <div className="flex items-center gap-3 mb-6 text-[11px] font-mono uppercase tracking-[0.2em] text-[#737373]">
              <span className="px-2 py-1 bg-[#ff6b00] text-[#0a0a0a] font-bold">
                Выпуск №042
              </span>
              <span>{today}</span>
              <span className="hidden sm:inline">·</span>
              <span className="hidden sm:inline">Standoff Press</span>
            </div>

            <h1 className="text-[42px] sm:text-6xl md:text-7xl lg:text-[88px] font-black leading-[0.95] tracking-tight text-balance mb-6">
              Промокоды
              <br />
              <span className="relative inline-block">
                Standoff&nbsp;2
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 bottom-1.5 h-3 bg-[#ff6b00] -z-0"
                />
                <span className="relative z-10">.</span>
              </span>
              <br />
              <span className="text-[#737373] font-light italic">
                по&nbsp;настоящему.
              </span>
            </h1>

            <p className="text-base md:text-lg text-[#404040] leading-relaxed max-w-xl text-pretty mb-8">
              Редакционный гайд по Standoff 2: рабочие промокоды,
              разборы патчей, тактики, тренировки прицела и экономика игры.
              Без регистраций, телеграм-каналов и подписок.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/hrc/promo"
                className="group inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#0a0a0a] text-[#fafaf7] font-mono uppercase tracking-[0.15em] text-sm border-2 border-[#0a0a0a] hover:bg-[#ff6b00] hover:text-[#0a0a0a] transition-colors"
              >
                Каталог промокодов
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
              <Link
                href="/hrc/guides"
                className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#fafaf7] text-[#0a0a0a] font-mono uppercase tracking-[0.15em] text-sm border-2 border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-[#fafaf7] transition-colors"
              >
                Читать гайды
              </Link>
            </div>
          </div>

          {/* Right column — masthead-style stat block */}
          <aside className="border-2 border-[#0a0a0a] bg-[#fafaf7]">
            <div className="px-5 py-3 bg-[#0a0a0a] text-[#fafaf7] text-[10px] font-mono uppercase tracking-[0.2em] flex items-center justify-between">
              <span>Сводка номера</span>
              <span className="text-[#ff6b00]">SO2 / live</span>
            </div>
            <dl className="divide-y divide-[#0a0a0a]/15">
              <Stat label="Промокодов" value={String(allPromos.length).padStart(2, '0')} />
              <Stat label="Новостей" value={String(getNewsSorted().length).padStart(2, '0')} />
              <Stat label="Гайдов" value={String(GUIDES.length).padStart(2, '0')} />
              <Stat label="Среднее время чтения" value="5 мин" />
            </dl>
          </aside>
        </div>
      </section>

      {/* PROMO STRIP ─────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 py-14 md:py-20 w-full">
        <SectionHead
          eyebrow="01 / Промокоды"
          icon={<Tag size={14} />}
          title="Свежие коды этой недели"
          description="Самые новые промокоды текущей недели. Жми «Показать код» — он скопируется в буфер обмена. Активация занимает 30 секунд."
          link={{ href: '/hrc/promo', label: 'Все коды' }}
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-8">
          {topPromos.map((promo, i) => (
            <PromoCard key={promo.id} promo={promo} index={i} />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS ─────────────────────────────────────────────── */}
      <section className="border-y-2 border-[#0a0a0a] bg-[#0a0a0a] text-[#fafaf7]">
        <div className="max-w-6xl mx-auto px-4 py-14 md:py-20">
          <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff6b00] mb-3">
            02 / Активация
          </div>
          <h2 className="text-3xl md:text-5xl font-black leading-tight mb-4 text-balance max-w-3xl">
            Три шага — и награда у тебя в инвентаре.
          </h2>
          <p className="text-[#a3a3a3] max-w-xl mb-12 text-pretty">
            Процедура одинакова для всех кодов. Если код не сработал —
            скорее всего, он истёк или вы уже активировали его на этом аккаунте.
          </p>

          <div className="grid gap-0 md:grid-cols-3 border-2 border-[#fafaf7]/15">
            <Step n={1} title="Скопируй код" body="На карточке нажми «Показать код» — он автоматически скопируется в буфер обмена телефона." />
            <Step n={2} title="Открой Standoff 2" body="Зайди в свой профиль и найди раздел «Магазин» или «Настройки» → «Промокод» в нижнем меню." />
            <Step n={3} title="Активируй" body="Вставь код, нажми «Активировать». Награда придёт в инвентарь в течение минуты." last />
          </div>
        </div>
      </section>

      {/* NEWS + GUIDES SPLIT ──────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 py-14 md:py-20 w-full">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* Newspaper column 1 — News */}
          <div>
            <SectionHead
              eyebrow="03 / Новости"
              icon={<Newspaper size={14} />}
              title="Что нового в игре"
              link={{ href: '/hrc/news', label: 'Все новости' }}
              compact
            />
            <ul className="mt-6 border-t-2 border-[#0a0a0a]">
              {latestNews.map((news, i) => (
                <li
                  key={news.slug}
                  className="border-b border-[#0a0a0a]/15 last:border-b-2 last:border-[#0a0a0a]"
                >
                  <Link
                    href={`/hrc/news/${news.slug}`}
                    className="group flex gap-5 py-5 items-start"
                  >
                    <div className="flex-shrink-0 w-12 text-[11px] font-mono uppercase tracking-[0.15em] text-[#737373] pt-1">
                      №{String(i + 1).padStart(2, '0')}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2 text-[10px] font-mono uppercase tracking-[0.18em]">
                        <span className="text-[#ff6b00]">
                          {NEWS_CATEGORIES[news.category]}
                        </span>
                        <time
                          dateTime={news.publishedAt}
                          className="text-[#737373]"
                        >
                          {new Date(news.publishedAt).toLocaleDateString('ru-RU', {
                            day: 'numeric',
                            month: 'long',
                          })}
                        </time>
                      </div>
                      <h3 className="text-lg md:text-xl font-bold leading-snug text-[#0a0a0a] group-hover:text-[#ff6b00] transition-colors text-balance">
                        {news.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#525252] leading-relaxed line-clamp-2">
                        {news.summary}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newspaper column 2 — Guides */}
          <div>
            <SectionHead
              eyebrow="04 / Гайды"
              icon={<BookOpen size={14} />}
              title="Прокачай свою игру"
              link={{ href: '/hrc/guides', label: 'Все гайды' }}
              compact
            />
            <ul className="mt-6 border-t-2 border-[#0a0a0a]">
              {featuredGuides.map((guide, i) => {
                const diff = DIFFICULTIES[guide.difficulty]
                return (
                  <li
                    key={guide.slug}
                    className="border-b border-[#0a0a0a]/15 last:border-b-2 last:border-[#0a0a0a]"
                  >
                    <Link
                      href={`/hrc/guides/${guide.slug}`}
                      className="group flex gap-5 py-5 items-start"
                    >
                      <div className="flex-shrink-0 w-12 text-[11px] font-mono uppercase tracking-[0.15em] text-[#737373] pt-1">
                        №{String(i + 1).padStart(2, '0')}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2 text-[10px] font-mono uppercase tracking-[0.18em]">
                          <span className="text-[#ff6b00]">
                            {TOPICS[guide.topic]}
                          </span>
                          <span style={{ color: diff.color }}>
                            {diff.label}
                          </span>
                          <span className="text-[#737373] ml-auto">
                            {guide.readMinutes} мин
                          </span>
                        </div>
                        <h3 className="text-lg md:text-xl font-bold leading-snug text-[#0a0a0a] group-hover:text-[#ff6b00] transition-colors text-balance">
                          {guide.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-[#525252] leading-relaxed line-clamp-2">
                          {guide.summary}
                        </p>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA SLAB ─────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 pb-14 md:pb-20 w-full">
        <div className="relative border-2 border-[#0a0a0a] bg-[#ff6b00] p-8 md:p-12 grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#0a0a0a] mb-3">
              ★ Открытый ресурс
            </div>
            <h2 className="text-3xl md:text-4xl font-black leading-tight text-[#0a0a0a] mb-3 text-balance">
              Получи свой первый промокод за 30 секунд.
            </h2>
            <p className="text-[#0a0a0a]/80 leading-relaxed text-pretty max-w-xl">
              Никакой регистрации, телеграм-каналов и подписок.
              Открыл сайт, скопировал код, активировал в игре. Простота, как мы любим.
            </p>
          </div>
          <Link
            href="/hrc/promo"
            className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#0a0a0a] text-[#fafaf7] font-mono uppercase tracking-[0.15em] text-sm border-2 border-[#0a0a0a] hover:bg-[#fafaf7] hover:text-[#0a0a0a] transition-colors whitespace-nowrap"
          >
            В каталог
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}

/* ───────── Internal helpers (kept local — only used here) ───────── */

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between px-5 py-3">
      <dt className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#737373]">
        {label}
      </dt>
      <dd className="font-mono font-bold text-2xl text-[#0a0a0a]">{value}</dd>
    </div>
  )
}

function SectionHead({
  eyebrow,
  icon,
  title,
  description,
  link,
  compact = false,
}: {
  eyebrow: string
  icon?: React.ReactNode
  title: string
  description?: string
  link?: { href: string; label: string }
  compact?: boolean
}) {
  return (
    <div className={`flex items-end justify-between gap-6 ${compact ? '' : 'pb-2'}`}>
      <div className="max-w-2xl">
        <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff6b00] mb-3">
          {icon}
          {eyebrow}
        </div>
        <h2
          className={`font-black leading-tight tracking-tight text-[#0a0a0a] text-balance ${
            compact ? 'text-2xl md:text-3xl' : 'text-3xl md:text-4xl'
          }`}
        >
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-[#525252] text-pretty max-w-xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.15em] text-[#0a0a0a] hover:text-[#ff6b00] transition-colors whitespace-nowrap pb-1.5"
        >
          {link.label}
          <ArrowRight size={12} />
        </Link>
      )}
    </div>
  )
}

function Step({
  n,
  title,
  body,
  last = false,
}: {
  n: number
  title: string
  body: string
  last?: boolean
}) {
  return (
    <div
      className={`relative p-6 md:p-8 ${
        last ? '' : 'md:border-r-2 border-b-2 md:border-b-0 border-[#fafaf7]/15'
      }`}
    >
      <div className="flex items-baseline gap-3 mb-4">
        <span className="font-mono text-5xl md:text-6xl font-black text-[#ff6b00] leading-none">
          {String(n).padStart(2, '0')}
        </span>
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#737373]">
          / шаг
        </span>
      </div>
      <h3 className="text-xl md:text-2xl font-bold mb-2 text-[#fafaf7]">{title}</h3>
      <p className="text-sm text-[#a3a3a3] leading-relaxed">{body}</p>
    </div>
  )
}
