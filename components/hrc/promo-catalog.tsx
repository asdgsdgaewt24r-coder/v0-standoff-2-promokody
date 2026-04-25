'use client'

import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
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
 *   - free-text search across reward and code
 *   - category chips (multi-select)
 *   - "active only" toggle that hides codes whose expiresAt <= now
 *
 * The "All" category is implicit — no chips selected = show everything.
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

  return (
    <>
      {/* Filter bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 mb-8">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по награде или коду…"
              className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-400 focus:bg-white transition-colors"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hideExpired}
              onChange={(e) => setHideExpired(e.target.checked)}
              className="w-4 h-4 rounded accent-orange-500"
            />
            Только активные
          </label>
        </div>

        <div className="flex items-center gap-2 mt-4 flex-wrap">
          <SlidersHorizontal size={16} className="text-slate-400" />
          <span className="text-xs uppercase tracking-wider text-slate-500 mr-1">
            Категория:
          </span>
          {(Object.keys(CATEGORIES) as PromoCategory[]).map((cat) => {
            const isActive = activeCats.includes(cat)
            const c = CATEGORIES[cat]
            return (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCat(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  isActive
                    ? 'border-transparent text-white'
                    : 'border-slate-200 text-slate-700 hover:border-slate-300 bg-white'
                }`}
                style={
                  isActive
                    ? { backgroundColor: c.color }
                    : undefined
                }
              >
                {c.label}
              </button>
            )
          })}
          {activeCats.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveCats([])}
              className="px-2 py-1 text-xs text-slate-500 hover:text-orange-600 transition-colors"
            >
              Сбросить
            </button>
          )}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl py-16 text-center">
          <div className="text-slate-900 font-semibold mb-1">
            Ничего не найдено
          </div>
          <p className="text-sm text-slate-500">
            Попробуй сбросить фильтры или поискать по другому запросу.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((promo) => (
            <PromoCard key={promo.id} promo={promo} />
          ))}
        </div>
      )}

      <p className="text-xs text-slate-500 mt-6">
        Показано {filtered.length} из {promos.length} промокодов.
      </p>
    </>
  )
}
