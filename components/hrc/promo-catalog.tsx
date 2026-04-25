'use client'

import { useMemo, useState } from 'react'
import { Search, X } from 'lucide-react'
import PromoCard from '@/components/hrc/promo-card'
import {
  type PromoCategory,
  type PromoCode,
  CATEGORIES,
} from '@/lib/hrc-content/promo-codes'

/**
 * Catalog rendered on /hrc/promo. Pure client-side filtering — the
 * full PROMO_CODES array is small (≤30 entries) so we ship it inline
 * and filter in the browser. No DB hit, no waterfall, no skeleton.
 *
 * Filters:
 *   - free-text search across reward / code / description
 *   - category chips (multi-select, mono-cap labels)
 *   - "active only" toggle that hides codes whose expiresAt <= now
 *
 * Visual style mirrors the rest of SO2Guide — black ink, paper bg,
 * orange accent on selection, mono labels for chrome.
 */
interface PromoCatalogProps {
  promos: PromoCode[]
}

export default function PromoCatalog({ promos }: PromoCatalogProps) {
  const [query, setQuery] = useState('')
  const [activeCats, setActiveCats] = useState<PromoCategory[]>([])
  const [hideExpired, setHideExpired] = useState(true)

  const filtered = useMemo(() => {
    const now = Date.now()
    const q = query.trim().toLowerCase()

    return promos.filter((p) => {
      if (hideExpired && p.expiresAt && new Date(p.expiresAt).getTime() < now) {
        return false
      }
      if (activeCats.length > 0 && !activeCats.includes(p.category)) {
        return false
      }
      if (q) {
        const haystack = (p.reward + ' ' + p.code + ' ' + p.description).toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })
  }, [promos, query, activeCats, hideExpired])

  function toggleCat(cat: PromoCategory) {
    setActiveCats((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    )
  }

  const filtersActive = activeCats.length > 0 || query.length > 0 || !hideExpired

  return (
    <>
      {/* Filter bar — mimics a sticky-note pinned to the page. */}
      <div className="border-2 border-[#0a0a0a] bg-[#fafaf7] mb-10">
        <div className="flex items-stretch border-b-2 border-[#0a0a0a]">
          <div className="hidden sm:flex items-center px-4 bg-[#0a0a0a] text-[#ff6b00]">
            <Search size={18} aria-hidden="true" />
          </div>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по награде, коду или описанию…"
            aria-label="Поиск по промокодам"
            className="flex-1 px-4 py-3 bg-transparent text-[#0a0a0a] text-base placeholder:text-[#737373] focus:outline-none focus:bg-[#fff8f0] transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Очистить поиск"
              className="px-4 text-[#737373] hover:text-[#ff6b00] transition-colors"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 px-4 py-3">
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#737373] mr-1">
            Категории:
          </span>

          {(Object.keys(CATEGORIES) as PromoCategory[]).map((cat) => {
            const isActive = activeCats.includes(cat)
            const c = CATEGORIES[cat]
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCat(cat)}
                aria-pressed={isActive}
                className={`relative px-3 py-1.5 text-[11px] font-mono uppercase tracking-[0.15em] border-2 transition-colors ${
                  isActive
                    ? 'border-[#0a0a0a] bg-[#0a0a0a] text-[#fafaf7]'
                    : 'border-[#0a0a0a] bg-[#fafaf7] text-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-[#fafaf7]'
                }`}
                style={
                  isActive
                    ? { borderLeftColor: c.color, borderLeftWidth: 6 }
                    : undefined
                }
              >
                {c.label}
              </button>
            )
          })}

          <label className="ml-auto flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.15em] text-[#0a0a0a] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hideExpired}
              onChange={(e) => setHideExpired(e.target.checked)}
              className="w-4 h-4 accent-[#ff6b00]"
            />
            Только активные
          </label>

          {filtersActive && (
            <button
              type="button"
              onClick={() => {
                setActiveCats([])
                setQuery('')
                setHideExpired(true)
              }}
              className="text-[11px] font-mono uppercase tracking-[0.15em] text-[#ff6b00] hover:underline underline-offset-4 px-2"
            >
              ✕ Сбросить
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="border-2 border-dashed border-[#0a0a0a]/30 bg-[#fafaf7] py-20 text-center">
          <div className="text-2xl font-bold text-[#0a0a0a] mb-2">
            Ничего не нашлось
          </div>
          <p className="text-sm text-[#737373] max-w-md mx-auto">
            Попробуй сбросить фильтры или поискать по другому слову.
            Возможно, нужный код истёк — попробуй включить «Только активные» в обратную сторону.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((promo, i) => (
            <PromoCard key={promo.id} promo={promo} index={i} />
          ))}
        </div>
      )}

      <p className="mt-8 text-[11px] font-mono uppercase tracking-[0.18em] text-[#737373]">
        Показано {String(filtered.length).padStart(2, '0')} из {String(promos.length).padStart(2, '0')} промокодов
      </p>
    </>
  )
}
