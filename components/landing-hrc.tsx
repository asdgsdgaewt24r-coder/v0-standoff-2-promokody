'use client'

import Link from 'next/link'
import { ArrowRight, Sparkles, Shield, Newspaper, BookOpen } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import PromoCard from '@/components/hrc/promo-card'
import { getPromoCodesSorted } from '@/lib/hrc-content/promo-codes'
import { getNewsSorted, NEWS_CATEGORIES } from '@/lib/hrc-content/news'
import { GUIDES, TOPICS } from '@/lib/hrc-content/guides'

/**
 * Standoff Hub — main /hrc landing.
 *
 * Layout (mobile-first, ~80% of our traffic):
 *   1. Hero — value prop + 3 trust counters
 *   2. Top promo codes — 3 freshest cards with reveal/copy
 *   3. How it works — 3 steps
 *   4. Latest news — 3 most recent articles
 *   5. Featured guides — 3 hand-picked guides
 *   6. CTA strip — link to full /hrc/promo catalog
 *
 * Tracking: useAnalytics('hrc') here registers the `visit` event.
 * Every PromoCard fires `trackClick()` on reveal, so the Yandex
 * placement / yclid funnel sees a click whenever a user actually
 * grabs a code. This keeps the conversion definition consistent
 * with the knife/knife2 landings.
 */
export default function LandingHrc() {
  useAnalytics('hrc')

  const allPromos = getPromoCodesSorted()
  const topPromos = allPromos.slice(0, 3)
  const latestNews = getNewsSorted().slice(0, 3)
  const featuredGuides = GUIDES.slice(0, 3)

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <SiteHeader />

      {/* HERO ────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-slate-200">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-orange-50 via-white to-white pointer-events-none"
        />
        <div className="relative max-w-6xl mx-auto px-4 py-12 md:py-20">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold mb-5">
              <Sparkles size={14} />
              Обновлено сегодня
            </span>

            <h1 className="text-3xl md:text-5xl font-bold text-slate-900 leading-tight tracking-tight mb-4 text-balance">
              Промокоды Standoff 2 — рабочие коды на голду, скины и кейсы
            </h1>

            <p className="text-base md:text-lg text-slate-600 leading-relaxed mb-8 text-pretty">
              Каталог проверенных промокодов 2026 года. Гайды по игре, новости
              обновлений и тактики от опытных игроков. Всё бесплатно, без
              регистрации и подписок.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/hrc/promo"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold transition-colors active:scale-[0.98]"
              >
                Все промокоды
                <ArrowRight size={18} />
              </Link>
              <Link
                href="/hrc/guides"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-semibold transition-colors"
              >
                Гайды по игре
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 md:gap-8 mt-12 md:mt-16 max-w-2xl">
            <Stat value={`${allPromos.length}+`}        label="Промокодов" />
            <Stat value={`${GUIDES.length}`}            label="Гайдов" />
            <Stat value={`${getNewsSorted().length}`}   label="Свежих новостей" />
          </div>
        </div>
      </section>

      {/* TOP PROMOS ───────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 py-12 md:py-16 w-full">
        <SectionHeader
          eyebrow="Промокоды"
          title="Свежие коды"
          description="Самые новые промокоды текущей недели. Жми «Показать код» — он скопируется в буфер."
          link={{ href: '/hrc/promo', label: 'Все коды' }}
        />

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3 mt-8">
          {topPromos.map((promo) => (
            <PromoCard key={promo.id} promo={promo} />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS ─────────────────────────────────────────── */}
      <section className="bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
          <SectionHeader
            eyebrow="Как пользоваться"
            title="Активация промокодов в Standoff 2"
            description="Стандартная процедура одинакова для всех кодов. Если код не сработал — скорее всего, он истёк."
          />

          <div className="grid gap-5 md:grid-cols-3 mt-8">
            <Step n={1} title="Скопируй код" body="На карточке нажми «Показать код» — он автоматически скопируется в буфер обмена." />
            <Step n={2} title="Открой Standoff 2" body="Зайди в свой профиль и найди раздел «Настройки» → «Промокод» в нижней части меню." />
            <Step n={3} title="Активируй" body="Вставь код, нажми «Активировать». Награда придёт в инвентарь в течение минуты." />
          </div>
        </div>
      </section>

      {/* LATEST NEWS ──────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 py-12 md:py-16 w-full">
        <SectionHeader
          eyebrow={
            <span className="inline-flex items-center gap-1.5">
              <Newspaper size={14} />
              Новости
            </span>
          }
          title="Что нового в Standoff 2"
          description="Обновления, ивенты, турниры и крупные изменения игры."
          link={{ href: '/hrc/news', label: 'Все новости' }}
        />

        <div className="grid gap-5 md:grid-cols-3 mt-8">
          {latestNews.map((news) => (
            <Link
              key={news.slug}
              href={`/hrc/news/${news.slug}`}
              className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-orange-300 hover:shadow-lg transition-all flex flex-col"
            >
              <span className="inline-flex self-start px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 mb-3">
                {NEWS_CATEGORIES[news.category]}
              </span>
              <h3 className="text-lg font-semibold text-slate-900 leading-snug mb-2 group-hover:text-orange-600 transition-colors">
                {news.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 flex-1">
                {news.summary}
              </p>
              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <time dateTime={news.publishedAt}>
                  {new Date(news.publishedAt).toLocaleDateString('ru-RU', {
                    day: 'numeric',
                    month: 'long',
                  })}
                </time>
                <span>{news.readMinutes} мин. чтения</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED GUIDES ──────────────────────────────────────── */}
      <section className="bg-slate-50 border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
          <SectionHeader
            eyebrow={
              <span className="inline-flex items-center gap-1.5">
                <BookOpen size={14} />
                Гайды
              </span>
            }
            title="Прокачай свою игру"
            description="Тренировки прицела, контроль отдачи, тактики на популярных картах."
            link={{ href: '/hrc/guides', label: 'Все гайды' }}
          />

          <div className="grid gap-5 md:grid-cols-3 mt-8">
            {featuredGuides.map((guide) => (
              <Link
                key={guide.slug}
                href={`/hrc/guides/${guide.slug}`}
                className="group bg-white border border-slate-200 rounded-2xl p-5 hover:border-orange-300 hover:shadow-lg transition-all flex flex-col"
              >
                <span className="inline-flex self-start px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 mb-3">
                  {TOPICS[guide.topic]}
                </span>
                <h3 className="text-lg font-semibold text-slate-900 leading-snug mb-2 group-hover:text-orange-600 transition-colors">
                  {guide.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 flex-1">
                  {guide.summary}
                </p>
                <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-500">
                  {guide.readMinutes} мин. чтения
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* TRUST STRIP ──────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 py-12 md:py-16 w-full">
        <div className="bg-slate-900 text-white rounded-3xl p-8 md:p-12 grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 text-orange-400 text-sm font-semibold mb-3">
              <Shield size={16} />
              Все коды проверены вручную
            </div>
            <h2 className="text-2xl md:text-3xl font-bold leading-tight mb-3">
              Получи свой первый промокод за 30 секунд
            </h2>
            <p className="text-slate-300 leading-relaxed text-pretty">
              Никакой регистрации, телеграм-каналов и подписок. Открыл сайт,
              скопировал код, активировал в игре. Простота, как у нас принято.
            </p>
          </div>
          <Link
            href="/hrc/promo"
            className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold whitespace-nowrap transition-colors"
          >
            Перейти в каталог
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}

/* ─────────── Internal helpers (kept local — only used here) ─────────── */

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="text-2xl md:text-4xl font-bold text-slate-900">{value}</div>
      <div className="text-xs md:text-sm text-slate-500 mt-1">{label}</div>
    </div>
  )
}

function SectionHeader({
  eyebrow,
  title,
  description,
  link,
}: {
  eyebrow: React.ReactNode
  title: string
  description?: string
  link?: { href: string; label: string }
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div className="max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2">
          {eyebrow}
        </div>
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 leading-tight">
          {title}
        </h2>
        {description && (
          <p className="text-slate-600 mt-2 text-pretty">{description}</p>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-orange-600 hover:text-orange-700 whitespace-nowrap"
        >
          {link.label}
          <ArrowRight size={14} />
        </Link>
      )}
    </div>
  )
}

function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="w-9 h-9 rounded-full bg-orange-500 text-white font-bold flex items-center justify-center mb-3">
        {n}
      </div>
      <h3 className="text-base font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{body}</p>
    </div>
  )
}
