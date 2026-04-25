'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Copy, Check, Clock } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'
import {
  type PromoCode,
  CATEGORIES,
  RARITIES,
} from '@/lib/hrc-content/promo-codes'

/**
 * Standard portal-style promo card.
 * - White surface, rounded-md, thin slate border, hover shadow.
 * - Top: small category badge (left) + rarity (right).
 * - Title is the reward, optional description below.
 * - Bottom: solid blue "Показать код" CTA. After click — flips to a
 *   neutral slate band with the code + copy icon. Same component is
 *   used both on landing page and the catalog grid.
 *
 * The reveal also calls `trackClick()` so the visitor logger flips
 * `clicked = true` for analytics — same hook as the other landings.
 */
interface PromoCardProps {
  promo: PromoCode
  enableTracking?: boolean
  /** Compact = no description, used in 3-up grid on the landing. */
  compact?: boolean
}

const DAY_MS = 24 * 60 * 60 * 1000

function daysUntil(iso: string | null): number | null {
  if (!iso) return null
  const ms = new Date(iso).getTime() - Date.now()
  if (ms <= 0) return 0
  return Math.ceil(ms / DAY_MS)
}

export default function PromoCard({
  promo,
  enableTracking = true,
  compact = false,
}: PromoCardProps) {
  const { trackClick } = useAnalytics('hrc')
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)

  const days = daysUntil(promo.expiresAt)
  const expiringSoon = days !== null && days > 0 && days <= 7
  const expired = days !== null && days === 0
  const isNew = Date.now() - new Date(promo.addedAt).getTime() < 7 * DAY_MS

  const cat = CATEGORIES[promo.category]
  const rar = RARITIES[promo.rarity]

  async function handleReveal() {
    if (expired) return
    setRevealed(true)
    try {
      await navigator.clipboard.writeText(promo.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Clipboard may fail without a user gesture (iframe / iOS) —
      // in that case we still show the code so users can long-press.
    }
    if (enableTracking) trackClick()
  }

  return (
    <article className="group flex flex-col rounded-lg bg-white border border-slate-200 transition-shadow hover:shadow-md hover:border-slate-300 overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-4">
        <span
          className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium"
          style={{ backgroundColor: cat.color + '15', color: cat.color }}
        >
          {cat.label}
        </span>
        <span className="text-xs text-slate-500">{rar.label}</span>
      </div>

      <div className="flex flex-col flex-1 px-4 pt-3 pb-4">
        <div className="flex flex-wrap items-center gap-1.5 min-h-[20px] mb-2">
          {isNew && !expired && (
            <span className="inline-flex items-center rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5 text-[11px] font-medium">
              Новый
            </span>
          )}
          {expiringSoon && !expired && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 text-amber-700 px-2 py-0.5 text-[11px] font-medium">
              <Clock className="h-3 w-3" />
              {days === 1 ? 'Последний день' : `Осталось ${days} дн.`}
            </span>
          )}
          {expired && (
            <span className="inline-flex items-center rounded-full bg-slate-100 text-slate-600 px-2 py-0.5 text-[11px] font-medium">
              Истёк
            </span>
          )}
        </div>

        <h3 className="text-base font-semibold text-slate-900 leading-snug mb-2 text-balance">
          {promo.reward}
        </h3>

        {!compact && (
          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 mb-4">
            {promo.description}
          </p>
        )}

        <div className="mt-auto flex flex-col gap-2">
          <button
            type="button"
            onClick={handleReveal}
            disabled={expired}
            aria-label={
              revealed
                ? `Скопировать промокод ${promo.code}`
                : `Показать промокод для награды ${promo.reward}`
            }
            className={
              'w-full rounded-md px-4 py-2.5 text-sm font-medium transition-colors ' +
              (expired
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : revealed
                  ? 'bg-slate-900 text-white hover:bg-slate-800'
                  : 'bg-blue-600 text-white hover:bg-blue-700')
            }
          >
            {revealed ? (
              <span className="flex items-center justify-center gap-2 font-mono tracking-wider">
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Скопировано
                  </>
                ) : (
                  <>
                    {promo.code}
                    <Copy className="h-3.5 w-3.5 opacity-70" />
                  </>
                )}
              </span>
            ) : (
              'Показать код'
            )}
          </button>

          <Link
            href={`/hrc/promo/${promo.id}`}
            className="text-center text-xs text-slate-500 hover:text-blue-600 transition-colors"
          >
            Подробная инструкция активации →
          </Link>
        </div>
      </div>
    </article>
  )
}
