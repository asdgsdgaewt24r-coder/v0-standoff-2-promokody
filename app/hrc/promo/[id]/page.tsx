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
 * so we can link to it from articles, share with friends, and surface
 * it in Yandex search.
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
    title: `Промокод ${promo.code} — ${promo.reward} | SO2Guide`,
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
        <article className="mx-auto max-w-3xl px-4 sm:px-6 py-10 md:py-14 w-full">
          <Link
            href="/hrc/promo"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-blue-600 mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Все промокоды
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
              style={{ backgroundColor: cat.color + '15', color: cat.color }}
            >
              <Tag className="h-3 w-3" />
              {cat.label}
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium"
              style={{ backgroundColor: rar.color + '15', color: rar.color }}
            >
              <Sparkles className="h-3 w-3" />
              {rar.label}
            </span>
            {expired && (
              <span className="inline-flex items-center rounded-full bg-slate-100 text-slate-600 px-2.5 py-1 text-xs font-medium">
                Истёк
              </span>
            )}
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight mb-4 text-balance">
            {promo.reward}
          </h1>

          <p className="text-base md:text-lg text-slate-600 leading-relaxed mb-6 text-pretty">
            {promo.description}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500 pb-6 mb-8 border-b border-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" />
              Опубликован {new Date(promo.addedAt).toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
            {promo.expiresAt && (
              <span
                className={
                  'inline-flex items-center gap-1.5 ' +
                  (expired ? 'text-red-600 font-medium' : 'text-slate-500')
                }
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
          <div className="mb-10 max-w-md">
            <PromoCard promo={promo} />
          </div>

          <section>
            <h2 className="text-2xl font-bold text-slate-900 mb-5 leading-tight">
              Как активировать промокод
            </h2>
            <ol className="rounded-lg border border-slate-200 divide-y divide-slate-200 overflow-hidden">
              {promo.howToUse.map((step, i) => (
                <li key={i} className="flex gap-4 items-start p-5 bg-white">
                  <span
                    aria-hidden="true"
                    className="flex-shrink-0 flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-white text-sm font-semibold"
                  >
                    {i + 1}
                  </span>
                  <span className="text-base text-slate-700 leading-relaxed pt-1">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <aside className="mt-10 rounded-lg bg-amber-50 border border-amber-200 p-5">
            <h3 className="font-semibold text-amber-900 text-base mb-1.5">
              Если код не сработал
            </h3>
            <p className="text-sm text-amber-900/80 leading-relaxed">
              Самые частые причины: код истёк, вы уже активировали его на этом
              аккаунте, или ввели с ошибкой (регистр и дефисы важны). Скопируйте
              код кнопкой выше — это исключит опечатки. Если ничего не помогает,{' '}
              <Link href="/contact" className="font-medium underline hover:text-amber-950">
                напишите нам
              </Link>{' '}
              — поправим запись в каталоге.
            </p>
          </aside>
        </article>

        {related.length > 0 && (
          <section className="bg-slate-50 border-t border-slate-200">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 md:py-14">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-1">
                Похожее в категории
              </h2>
              <p className="text-sm text-slate-500 mb-8">«{cat.label}»</p>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
