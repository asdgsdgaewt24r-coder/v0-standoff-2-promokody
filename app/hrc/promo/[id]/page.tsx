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
 *
 * `params` is awaited because we're on Next.js 16, where dynamic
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
    <div className="min-h-screen bg-[#fafaf7] text-[#0a0a0a] font-sans flex flex-col">
      <HrcVisitTracker />
      <SiteHeader />

      <main className="flex-1">
        <article className="max-w-3xl mx-auto px-4 py-10 md:py-16 w-full">
          <Link
            href="/hrc/promo"
            className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.18em] text-[#737373] hover:text-[#ff6b00] mb-8 transition-colors"
          >
            <ArrowLeft size={14} />
            ← Назад в каталог
          </Link>

          <div className="flex items-center gap-2 mb-5 flex-wrap text-[10px] font-mono uppercase tracking-[0.2em]">
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border-2 border-[#0a0a0a]"
              style={{ color: cat.color }}
            >
              <Tag size={11} />
              {cat.label}
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#0a0a0a]"
              style={{ color: rar.color }}
            >
              <Sparkles size={11} />
              {rar.label}
            </span>
            {expired && (
              <span className="inline-flex items-center px-2.5 py-1 bg-[#0a0a0a] text-[#fafaf7]">
                истёк
              </span>
            )}
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-[#0a0a0a] leading-[0.98] tracking-tight mb-5 text-balance">
            {promo.reward}
          </h1>

          <p className="text-base md:text-lg text-[#404040] leading-relaxed mb-8 text-pretty max-w-2xl">
            {promo.description}
          </p>

          <div className="flex items-center gap-x-6 gap-y-2 text-[11px] font-mono uppercase tracking-[0.18em] text-[#737373] mb-10 flex-wrap pb-6 border-b-2 border-[#0a0a0a]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={12} />
              Опубликован {new Date(promo.addedAt).toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
            {promo.expiresAt && (
              <span
                className={`inline-flex items-center gap-1.5 ${
                  expired ? 'text-[#dc2626] font-bold' : ''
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
          <div className="mb-12 max-w-md">
            <PromoCard promo={promo} />
          </div>

          <section>
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff6b00] mb-3">
              Инструкция · 0{promo.howToUse.length} шагов
            </div>
            <h2 className="text-2xl md:text-3xl font-black text-[#0a0a0a] mb-6 leading-tight">
              Как активировать промокод
            </h2>
            <ol className="border-2 border-[#0a0a0a] divide-y-2 divide-[#0a0a0a]">
              {promo.howToUse.map((step, i) => (
                <li
                  key={i}
                  className="flex gap-5 items-start p-5 bg-[#fafaf7]"
                >
                  <span
                    aria-hidden="true"
                    className="flex-shrink-0 font-mono font-black text-3xl md:text-4xl text-[#ff6b00] leading-none w-12"
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-base text-[#262626] leading-[1.65] pt-1">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <aside className="mt-10 p-6 border-2 border-[#0a0a0a] bg-[#fff8f0]">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff6b00] mb-2">
              ! Если не работает
            </div>
            <h3 className="font-bold text-[#0a0a0a] text-lg mb-2">
              Самые частые причины
            </h3>
            <p className="text-sm text-[#404040] leading-relaxed">
              Код истёк, вы уже активировали его на этом аккаунте, или ввели с
              ошибкой (регистр и дефисы важны). Скопируйте код кнопкой выше — это
              исключит опечатки. Если ничего не помогает, напишите{' '}
              <Link href="/contact" className="underline underline-offset-4 hover:text-[#ff6b00]">
                в редакцию
              </Link>{' '}
              — поправим запись в каталоге.
            </p>
          </aside>
        </article>

        {related.length > 0 && (
          <section className="border-t-2 border-[#0a0a0a]">
            <div className="max-w-6xl mx-auto px-4 py-14 md:py-20">
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff6b00] mb-3">
                Похожее в категории
              </div>
              <h2 className="text-3xl md:text-4xl font-black text-[#0a0a0a] mb-10 leading-tight">
                Ещё «{cat.label}»
              </h2>
              <div className="grid gap-6 md:grid-cols-3">
                {related.map((r, i) => (
                  <PromoCard key={r.id} promo={r} compact index={i} />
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
