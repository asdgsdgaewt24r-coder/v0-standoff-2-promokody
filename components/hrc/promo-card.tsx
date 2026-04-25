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
 * One promocode rendered in editorial / "коупон" style.
 *
 * Design intent — make the card feel like a printed coupon torn from
 * a newspaper:
 *   - thick black border, no rounded corners (paper feel)
 *   - the code itself sits on a black band like a barcode label
 *   - the rarity & category live in mono-cap micro-tags, not pills
 *   - the dotted underline along the title nods to old print zines
 *
 * The "Показать код" button keeps two purposes:
 *   1. UX — reveals the code and copies it to the clipboard with one tap
 *   2. Analytics — fires `trackClick()` so the visitor logger flips
 *      `clicked = true` in the DB (same hook the other landings use).
 *
 * `enableTracking` is true on the public landings (default) and false
 * on internal previews so we don't double-count when revealing on the
 * detail page.
 */
interface PromoCardProps {
  promo: PromoCode
  enableTracking?: boolean
  /** Compact mode hides description for tighter grids on /hrc home. */
  compact?: boolean
  /** Issue number stamped on the card top-right (decorative). */
  index?: number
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
  index,
}: PromoCardProps) {
  const { trackClick } = useAnalytics('hrc')
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)

  const days = daysUntil(promo.expiresAt)
  const expiringSoon = days !== null && days <= 7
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
      // Clipboard can fail on iframes / iOS without user gesture —
      // we still show the code visually for long-press copy.
    }
    if (enableTracking) trackClick()
  }

  // Decorative "issue" stamp — uses the array index passed in by the
  // listing page, falls back to the addedAt day if absent.
  const stamp =
    typeof index === 'number'
      ? String(index + 1).padStart(3, '0')
      : new Date(promo.addedAt).toLocaleDateString('ru-RU').replace(/\./g, '·')

  return (
    <article className="group relative bg-[#fafaf7] border-2 border-[#0a0a0a] flex flex-col transition-transform hover:-translate-y-0.5 hover:translate-x-0.5">
      {/* Top header bar — like a coupon header strip. */}
      <header className="flex items-center justify-between border-b-2 border-[#0a0a0a] px-4 py-2 bg-[#0a0a0a] text-[#fafaf7]">
        <span
          className="text-[10px] font-mono uppercase tracking-[0.2em]"
          style={{ color: cat.color }}
        >
          ▍ {cat.label}
        </span>
        <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#737373]">
          № {stamp}
        </span>
      </header>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-3 min-h-[20px]">
          {isNew && !expired && (
            <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.15em] bg-[#ff6b00] text-[#0a0a0a] font-bold">
              ◆ Новый
            </span>
          )}
          {expiringSoon && !expired && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.15em] border border-[#0a0a0a] text-[#0a0a0a]">
              <Clock size={10} />
              {days === 1 ? 'последний день' : `${days} дн.`}
            </span>
          )}
          {expired && (
            <span className="inline-flex items-center px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.15em] bg-[#0a0a0a] text-[#fafaf7]">
              истёк
            </span>
          )}
          <span className="ml-auto text-[10px] font-mono uppercase tracking-[0.15em] text-[#737373]">
            {rar.label}
          </span>
        </div>

        <h3 className="text-lg font-bold text-[#0a0a0a] leading-snug mb-2 text-balance">
          {promo.reward}
        </h3>

        {!compact && (
          <p className="text-sm text-[#525252] leading-relaxed line-clamp-3 mb-5">
            {promo.description}
          </p>
        )}

        <div className="mt-auto flex flex-col">
          {/* The reveal button doubles as the "barcode" of the card. */}
          <button
            type="button"
            onClick={handleReveal}
            disabled={expired}
            aria-label={
              revealed
                ? `Скопировать промокод ${promo.code}`
                : `Показать промокод для награды ${promo.reward}`
            }
            className={`relative w-full px-4 py-3.5 font-mono text-sm tracking-[0.1em] uppercase transition-all border-2 ${
              expired
                ? 'border-[#0a0a0a]/30 bg-[#fafaf7] text-[#0a0a0a]/40 cursor-not-allowed'
                : revealed
                  ? 'border-[#0a0a0a] bg-[#0a0a0a] text-[#fafaf7]'
                  : 'border-[#0a0a0a] bg-[#ff6b00] text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-[#ff6b00] active:scale-[0.99]'
            }`}
          >
            {revealed ? (
              <span className="flex items-center justify-center gap-2 font-bold">
                {copied ? (
                  <>
                    <Check size={14} />
                    Скопировано
                  </>
                ) : (
                  <>
                    {promo.code}
                    <Copy size={12} className="opacity-70" />
                  </>
                )}
              </span>
            ) : (
              <span className="font-bold">▸ Показать код</span>
            )}
          </button>

          <Link
            href={`/hrc/promo/${promo.id}`}
            className="text-center text-[11px] font-mono uppercase tracking-[0.15em] text-[#737373] hover:text-[#ff6b00] transition-colors mt-3"
          >
            Инструкция активации →
          </Link>
        </div>
      </div>
    </article>
  )
}
