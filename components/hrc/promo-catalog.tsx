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
 * full PROMO_CODES array is small (~30 entries) so we ship it inline
 * and filter in the browser. No DB hit, no skeleton.
 *
 * Filter UI mirrors patterns from large RU portals:
 * - search input with icon prefix and a clear button
 * - category chips below (multi-select, neutral defaults)
 * - "active only" toggle aligned to the right
 *
 * Visual style is fully neutral: white surface, slate borders,
 * blue accent for active state. No editorial decoration.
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
      {/* Filter bar — clean white card with thin border. */}
      <div className="rounded-lg border border-slate-200 bg-white mb-8">
        <div className="relative border-b border-slate-200">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по награде, коду или описанию"
            aria-label="Поиск по промокодам"
            className="w-full pl-11 pr-10 py-3 bg-transparent text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:bg-slate-50 transition-colors rounded-t-lg"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Очистить поиск"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 transition-colors rounded"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 px-4 py-3">
          <span className="text-xs font-medium text-slate-500 mr-1">Категории:</span>

          {(Object.keys(CATEGORIES) as PromoCategory[]).map((cat) => {
            const isActive = activeCats.includes(cat)
            const c = CATEGORIES[cat]
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCat(cat)}
                aria-pressed={isActive}
                className={
                  'inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border transition-colors ' +
                  (isActive
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50')
                }
                style={
                  !isActive
                    ? { color: c.color, borderColor: c.color + '40' }
                    : undefined
                }
              >
                {c.label}
              </button>
            )
          })}

          <label className="ml-auto flex items-center gap-2 text-xs text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hideExpired}
              onChange={(e) => setHideExpired(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-blue-600"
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
              className="text-xs font-medium text-blue-600 hover:text-blue-700 px-2"
            >
              Сбросить фильтры
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">
          <h3 className="text-lg font-semibold text-slate-900 mb-2">
            Ничего не нашлось
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto px-4">
            Попробуйте сбросить фильтры или поискать по другому слову.
            Возможно, нужный код истёк — снимите галочку «Только активные».
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-4 text-sm text-slate-500">
            <span>
              Найдено: <span className="font-semibold text-slate-900">{filtered.length}</span>
              <span className="text-slate-400"> из {promos.length}</span>
            </span>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((promo) => (
              <PromoCard key={promo.id} promo={promo} />
            ))}
          </div>
        </>
      )}
    </>
  )
}
