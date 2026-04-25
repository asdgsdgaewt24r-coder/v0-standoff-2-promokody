'use client'

import Link from 'next/link'
import {
  ArrowRight,
  Newspaper,
  BookOpen,
  Tag,
  Tags,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import PromoCard from '@/components/hrc/promo-card'
import { getPromoCodesSorted } from '@/lib/hrc-content/promo-codes'
import { getNewsSorted, NEWS_CATEGORIES } from '@/lib/hrc-content/news'
import { GUIDES, TOPICS, DIFFICULTIES } from '@/lib/hrc-content/guides'

/**
 * SO2Guide — main /hrc landing page.
 *
 * Visual style: classic Russian gaming/info portal.
 * - White surface, slate borders, subtle shadows on hover.
 * - Blue accent for CTAs and active state, no editorial decoration.
 * - Sections: Hero (with stats), Features (why us), Promo strip,
 *   How activation works, News + Guides split, final CTA.
 *
 * Tracking: useAnalytics('hrc') registers the visit. Each PromoCard
 * fires `trackClick()` on reveal for conversion attribution.
 */
export default function LandingHrc() {
  useAnalytics('hrc')

  const allPromos = getPromoCodesSorted()
  const topPromos = allPromos.slice(0, 3)
  const latestNews = getNewsSorted().slice(0, 4)
  const featuredGuides = GUIDES.slice(0, 4)

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <SiteHeader />

      {/* HERO ─────────────────────────────────────────────────────── */}
      <section className="bg-gradient-to-b from-slate-50 to-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 md:py-16">
          <div className="grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-center">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-medium mb-5">
                <Zap className="h-3.5 w-3.5" />
                Обновлено сегодня
              </span>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
                Промокоды и гайды по&nbsp;Standoff&nbsp;2
              </h1>
              <p className="mt-5 text-base md:text-lg text-slate-600 leading-relaxed text-pretty max-w-xl">
                Информационный портал для игроков Standoff 2: рабочие
                промокоды на голду и скины, разборы патчей, тактические
                гайды и тренировки. Без регистрации и подписок.
              </p>
              <div className="mt-7 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/hrc/promo"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                >
                  <Tag className="h-4 w-4" />
                  Каталог промокодов
                </Link>
                <Link
                  href="/hrc/guides"
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-3 text-sm font-medium text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  <BookOpen className="h-4 w-4" />
                  Читать гайды
                </Link>
              </div>
            </div>

            {/* Stats card */}
            <aside className="rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
              <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  В каталоге сейчас
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  обновляется
                </span>
              </div>
              <dl className="divide-y divide-slate-100">
                <Stat label="Промокодов" value={allPromos.length} />
                <Stat label="Новостей" value={getNewsSorted().length} />
                <Stat label="Гайдов" value={GUIDES.length} />
                <Stat
                  label="Бесплатно"
                  value="100%"
                  hint="без регистрации"
                />
              </dl>
            </aside>
          </div>
        </div>
      </section>

      {/* FEATURES STRIP ───────────────────────────────────────────── */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
          <div className="grid gap-6 sm:grid-cols-3">
            <Feature
              icon={<ShieldCheck className="h-5 w-5 text-blue-600" />}
              title="Только рабочие коды"
              text="Каждый промокод проверяем перед публикацией и убираем из активных, как только он перестаёт работать."
            />
            <Feature
              icon={<Tags className="h-5 w-5 text-blue-600" />}
              title="Голда, скины, кейсы"
              text="Категории и фильтры в каталоге помогают быстро найти то, что нужно: голду, скины оружия, кейсы или ивенты."
            />
            <Feature
              icon={<BookOpen className="h-5 w-5 text-blue-600" />}
              title="Гайды от практиков"
              text="Разборы тактик на популярных картах, экономика, настройки прицела и чувствительности — без воды."
            />
          </div>
        </div>
      </section>

      {/* PROMO STRIP ──────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 md:py-16 w-full">
        <SectionHead
          title="Свежие промокоды"
          description="Самые новые коды этой недели. Нажмите «Показать код» — он скопируется в буфер обмена."
          link={{ href: '/hrc/promo', label: 'Все промокоды' }}
        />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {topPromos.map((promo) => (
            <PromoCard key={promo.id} promo={promo} />
          ))}
        </div>
      </section>

      {/* HOW IT WORKS ─────────────────────────────────────────────── */}
      <section className="bg-slate-50 border-y border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 md:py-16">
          <SectionHead
            title="Как активировать промокод"
            description="Процедура одинакова для всех кодов. Если код не сработал — скорее всего, он истёк или вы уже активировали его на этом аккаунте."
          />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            <Step
              n={1}
              title="Скопируйте код"
              body="На карточке нажмите «Показать код» — он автоматически скопируется в буфер обмена устройства."
            />
            <Step
              n={2}
              title="Откройте Standoff 2"
              body="Зайдите в свой профиль и найдите раздел «Магазин» или «Настройки» → «Промокод» в нижнем меню."
            />
            <Step
              n={3}
              title="Активируйте"
              body="Вставьте код, нажмите «Активировать». Награда придёт в инвентарь в течение минуты."
            />
          </div>
        </div>
      </section>

      {/* NEWS + GUIDES SPLIT ──────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-12 md:py-16 w-full">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHead
              icon={<Newspaper className="h-4 w-4 text-blue-600" />}
              title="Новости игры"
              link={{ href: '/hrc/news', label: 'Все новости' }}
              compact
            />
            <ul className="mt-5 divide-y divide-slate-200 border-t border-slate-200">
              {latestNews.map((news) => (
                <li key={news.slug}>
                  <Link
                    href={`/hrc/news/${news.slug}`}
                    className="group block py-4 hover:bg-slate-50 -mx-4 px-4 rounded-md transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-1.5 text-xs">
                      <span className="inline-flex items-center rounded-full bg-blue-50 text-blue-700 px-2 py-0.5 font-medium">
                        {NEWS_CATEGORIES[news.category]}
                      </span>
                      <time
                        dateTime={news.publishedAt}
                        className="text-slate-500"
                      >
                        {new Date(news.publishedAt).toLocaleDateString('ru-RU', {
                          day: 'numeric',
                          month: 'long',
                        })}
                      </time>
                    </div>
                    <h3 className="text-base md:text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug text-balance">
                      {news.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed line-clamp-2">
                      {news.summary}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <SectionHead
              icon={<BookOpen className="h-4 w-4 text-blue-600" />}
              title="Популярные гайды"
              link={{ href: '/hrc/guides', label: 'Все гайды' }}
              compact
            />
            <ul className="mt-5 divide-y divide-slate-200 border-t border-slate-200">
              {featuredGuides.map((guide) => {
                const diff = DIFFICULTIES[guide.difficulty]
                return (
                  <li key={guide.slug}>
                    <Link
                      href={`/hrc/guides/${guide.slug}`}
                      className="group block py-4 hover:bg-slate-50 -mx-4 px-4 rounded-md transition-colors"
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-1.5 text-xs">
                        <span className="inline-flex items-center rounded-full bg-blue-50 text-blue-700 px-2 py-0.5 font-medium">
                          {TOPICS[guide.topic]}
                        </span>
                        <span
                          className="inline-flex items-center rounded-full px-2 py-0.5 font-medium"
                          style={{
                            backgroundColor: diff.color + '15',
                            color: diff.color,
                          }}
                        >
                          {diff.label}
                        </span>
                        <span className="text-slate-500 ml-auto">
                          {guide.readMinutes} мин
                        </span>
                      </div>
                      <h3 className="text-base md:text-lg font-semibold text-slate-900 group-hover:text-blue-600 transition-colors leading-snug text-balance">
                        {guide.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed line-clamp-2">
                        {guide.summary}
                      </p>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA ──────────────────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-12 md:pb-20 w-full">
        <div className="rounded-lg bg-blue-600 text-white px-6 py-8 md:px-10 md:py-10 grid gap-5 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold leading-tight text-balance">
              Получите свой первый промокод за 30&nbsp;секунд
            </h2>
            <p className="mt-2 text-blue-100 leading-relaxed text-pretty max-w-xl">
              Никакой регистрации, телеграм-каналов и подписок.
              Откройте сайт, скопируйте код и активируйте в игре.
            </p>
          </div>
          <Link
            href="/hrc/promo"
            className="inline-flex items-center justify-center gap-2 rounded-md bg-white text-blue-700 px-5 py-3 text-sm font-medium hover:bg-blue-50 transition-colors whitespace-nowrap"
          >
            В каталог промокодов
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}

/* ───────── Internal helpers ────────────────────────────────────── */

function Stat({
  label,
  value,
  hint,
}: {
  label: string
  value: string | number
  hint?: string
}) {
  return (
    <div className="flex items-baseline justify-between px-5 py-3.5">
      <dt className="text-sm text-slate-600">{label}</dt>
      <dd className="text-right">
        <span className="text-xl font-bold text-slate-900">{value}</span>
        {hint && <span className="ml-1.5 text-xs text-slate-500">{hint}</span>}
      </dd>
    </div>
  )
}

function Feature({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode
  title: string
  text: string
}) {
  return (
    <div className="flex gap-3">
      <div className="flex-shrink-0 mt-0.5 flex h-9 w-9 items-center justify-center rounded-md bg-blue-50">
        {icon}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-slate-900 mb-1">{title}</h3>
        <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
      </div>
    </div>
  )
}

function SectionHead({
  icon,
  title,
  description,
  link,
  compact = false,
}: {
  icon?: React.ReactNode
  title: string
  description?: string
  link?: { href: string; label: string }
  compact?: boolean
}) {
  return (
    <div className="flex items-end justify-between gap-6">
      <div className="max-w-2xl">
        <div className="flex items-center gap-2">
          {icon}
          <h2
            className={
              'font-bold tracking-tight text-slate-900 text-balance ' +
              (compact ? 'text-xl md:text-2xl' : 'text-2xl md:text-3xl')
            }
          >
            {title}
          </h2>
        </div>
        {description && (
          <p className="mt-2 text-slate-600 text-pretty leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {link && (
        <Link
          href={link.href}
          className="hidden sm:inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap pb-1"
        >
          {link.label}
          <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  )
}

function Step({ n, title, body }: { n: number; title: string; body: string }) {
  return (
    <div className="rounded-lg bg-white border border-slate-200 p-6">
      <div className="flex items-center gap-3 mb-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white text-sm font-semibold">
          {n}
        </span>
        <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      </div>
      <p className="text-sm text-slate-600 leading-relaxed">{body}</p>
    </div>
  )
}
