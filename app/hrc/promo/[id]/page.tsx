import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, Sparkles, Tag } from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'
import HrcVisitTracker from '@/components/hrc/visit-tracker'
import PromoCard from '@/components/hrc/promo-card'
import {
  CATEGORIES,
  PROMO_CODES,
  RARITIES,
  getPromoCodeById,
} from '@/lib/hrc-content/promo-codes'

/**
 * Single-promo detail page. SEO-focused — full text, structured
 * activation steps, related codes block. Each promo gets its own URL
 * so we can link to it from blog posts, share with friends, and
 * surface in Yandex search.
 *
 * params is awaited because we're on Next.js 16, where dynamic
 * segments are async.
 */
type Props = { params: Promise<{ id: string }> }

export async function generateStaticParams() {
  return PROMO_CODES.map((p) => ({ id: p.id }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const promo = getPromoCodeById(id)
  if (!promo) return { title: 'Промокод не найден' }

  return {
    title: `Промокод ${promo.code} — ${promo.reward} | Standoff Hub`,
    description: promo.description,
  }
}

export default async function PromoDetailPage({ params }: Props) {
  const { id } = await params
  const promo = getPromoCodeById(id)
  if (!promo) notFound()

  const cat = CATEGORIES[promo.category]
  const rar = RARITIES[promo.rarity]
  const expired =
    promo.expiresAt !== null && new Date(promo.expiresAt).getTime() <= Date.now()

  // Related = same category, excluding self, max 3
  const related = PROMO_CODES.filter(
    (p) => p.category === promo.category && p.id !== promo.id,
  ).slice(0, 3)

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-4 py-10 md:py-14 w-full">
          <Link
            href="/hrc/promo"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-orange-600 mb-6 transition-colors"
          >
            <ArrowLeft size={16} />
            Все промокоды
          </Link>

          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
              style={{ backgroundColor: cat.color + '15', color: cat.color }}
            >
              <Tag size={12} />
              {cat.label}
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
              style={{ backgroundColor: rar.color + '15', color: rar.color }}
            >
              <Sparkles size={12} />
              {rar.label}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-3 text-balance">
            {promo.reward}
          </h1>

          <p className="text-base text-slate-600 leading-relaxed mb-6 text-pretty">
            {promo.description}
          </p>

          <div className="flex items-center gap-4 text-xs text-slate-500 mb-8 flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={14} />
              Добавлен{' '}
              {new Date(promo.addedAt).toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
            {promo.expiresAt && (
              <span
                className={`inline-flex items-center gap-1.5 ${
                  expired ? 'text-rose-600 font-semibold' : ''
                }`}
              >
                {expired ? 'Истёк ' : 'Действует до '}
                {new Date(promo.expiresAt).toLocaleDateString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            )}
          </div>

          {/* The actual code reveal — same component for consistency */}
          <div className="mb-12">
            <PromoCard promo={promo} />
          </div>

          <section>
            <h2 className="text-xl md:text-2xl font-semibold text-slate-900 mb-4">
              Как активировать промокод
            </h2>
            <ol className="space-y-3">
              {promo.howToUse.map((step, i) => (
                <li
                  key={i}
                  className="flex gap-4 items-start bg-slate-50 border border-slate-200 rounded-xl p-4"
                >
                  <span className="flex-shrink-0 w-7 h-7 rounded-full bg-orange-500 text-white text-sm font-bold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <span className="text-sm md:text-base text-slate-700 leading-relaxed pt-0.5">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-10 p-5 bg-orange-50 border border-orange-200 rounded-2xl">
            <h3 className="font-semibold text-slate-900 mb-2">
              Не работает промокод?
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed">
              Самые частые причины: код истёк, ты уже его активировал ранее на
              этом аккаунте, или ввёл с ошибкой (регистр и дефисы важны).
              Скопируй код кнопкой выше — это исключит опечатки.
            </p>
          </div>
        </article>

        {related.length > 0 && (
          <section className="bg-slate-50 border-t border-slate-200">
            <div className="max-w-6xl mx-auto px-4 py-12 md:py-14">
              <div className="text-xs font-semibold uppercase tracking-wider text-orange-600 mb-2">
                Похожие промокоды
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-8">
                Ещё в категории «{cat.label}»
              </h2>
              <div className="grid gap-5 md:grid-cols-3">
                {related.map((r) => (
                  <PromoCard key={r.id} promo={r} compact />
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
