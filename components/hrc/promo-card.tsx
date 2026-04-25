'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Copy, Check, Clock, Gift } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'
import {
  type PromoCode,
  CATEGORIES,
  RARITIES,
} from '@/lib/hrc-content/promo-codes'

/**
 * One promocode rendered as a card on /hrc and /hrc/promo.
 *
 * The "Показать код" button has dual purpose:
 *   1. UX — reveals the code and copies it to the clipboard with one tap
 *      (the highest-converting pattern for promo sites).
 *   2. Analytics — fires `trackClick()` so the visitor logger flips
 *      `clicked = true` in the DB, which is how we measure landing
 *      conversion. Same hook the knife/knife2/sub landings use.
 *
 * `enableTracking` is true on the public landings (default) and false
 * on internal previews — so we don't double-count when revealing on
 * the detail page.
 */
interface PromoCardProps {
  promo: PromoCode
  enableTracking?: boolean
  /** Compact mode hides description for tighter grids on /hrc home. */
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
  const expiringSoon = days !== null && days <= 7
  const expired = days !== null && days === 0
  const isNew =
    Date.now() - new Date(promo.addedAt).getTime() < 7 * DAY_MS

  const cat = CATEGORIES[promo.category]
  const rar = RARITIES[promo.rarity]

  async function handleReveal() {
    if (expired) return

    // First click reveals + copies. Subsequent clicks re-copy in case
    // the user accidentally cleared the clipboard.
    setRevealed(true)

    try {
      await navigator.clipboard.writeText(promo.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Clipboard can fail on iframes / iOS without user gesture —
      // we still show the code visually so the user can long-press
      // to copy manually.
    }

    // Funnel hit: counts toward HRC landing CTR. Only the first
    // reveal in a session matters for our metrics, but trackClick is
    // idempotent on the server side so re-firing is safe.
    if (enableTracking) trackClick()
  }

  return (
    <article className="group relative bg-white rounded-2xl border border-slate-200 hover:border-orange-300 hover:shadow-lg transition-all overflow-hidden flex flex-col">
      {/* Top color band keyed off the rarity. Gives instant visual
          rank without taking room on the card. */}
      <div className="h-1.5" style={{ backgroundColor: rar.color }} />

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-3">
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
            style={{
              backgroundColor: cat.color + '15',
              color: cat.color,
            }}
          >
            <Gift size={12} />
            {cat.label}
          </span>

          <div className="flex gap-1.5">
            {isNew && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-emerald-700">
                NEW
              </span>
            )}
            {expiringSoon && !expired && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-700">
                <Clock size={10} />
                {days === 1 ? 'последний день' : `${days} дн.`}
              </span>
            )}
            {expired && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-200 text-slate-600">
                ИСТЁК
              </span>
            )}
          </div>
        </div>

        <h3 className="text-base font-semibold text-slate-900 leading-snug mb-1">
          {promo.reward}
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          {rar.label} · {compact ? '' : `Добавлен ${new Date(promo.addedAt).toLocaleDateString('ru-RU')}`}
        </p>

        {!compact && (
          <p className="text-sm text-slate-600 leading-relaxed line-clamp-2 mb-4">
            {promo.description}
          </p>
        )}

        <div className="mt-auto flex flex-col gap-2">
          <button
            type="button"
            onClick={handleReveal}
            disabled={expired}
            className={`relative w-full px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
              expired
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : revealed
                  ? 'bg-slate-900 text-white hover:bg-slate-800'
                  : 'bg-orange-500 text-white hover:bg-orange-600 active:scale-[0.98]'
            }`}
          >
            {revealed ? (
              <span className="flex items-center justify-center gap-2 font-mono tracking-wider">
                {copied ? (
                  <>
                    <Check size={16} />
                    Скопировано!
                  </>
                ) : (
                  <>
                    {promo.code}
                    <Copy size={14} className="opacity-60" />
                  </>
                )}
              </span>
            ) : (
              <span>Показать код</span>
            )}
          </button>

          <Link
            href={`/hrc/promo/${promo.id}`}
            className="text-center text-xs text-slate-500 hover:text-orange-600 transition-colors"
          >
            Подробнее об активации →
          </Link>
        </div>
      </div>
    </article>
  )
}
