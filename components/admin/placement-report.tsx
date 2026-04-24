'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Ban,
  CheckCircle2,
  Copy,
  Download,
  Filter,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'

// ---------------------------------------------------------------------------
// Types — keep in sync with app/api/admin/placement-report/route.ts response.
// ---------------------------------------------------------------------------
type PlacementRow = {
  placement: string
  source_type: string | null
  visits: number
  clicks: number
  unique_ips: number
  bounces: number
  datacenter_visits: number
  suspicious_visits: number
  avg_risk: number
  ctr_pct: number
  bounce_pct: number
  datacenter_pct: number
  suspicious_pct: number
  first_seen: string
  last_seen: string
  devices: string[] | null
  countries: string[] | null
  blocked: boolean
}

type Sort =
  | 'visits'
  | 'clicks'
  | 'ctr'
  | 'bounce'
  | 'risk'
  | 'datacenter'
  | 'suspicious'

const SORT_LABEL: Record<Sort, string> = {
  visits: 'Визиты',
  clicks: 'Клики CTA',
  ctr: 'CTR (%)',
  bounce: 'Отказы (%)',
  risk: 'Средний риск',
  datacenter: 'Datacenter IP (%)',
  suspicious: 'Подозр. (%)',
}

const WINDOW_OPTIONS = [1, 3, 7, 14, 30, 60, 90]

export default function PlacementReport() {
  // Rolling-window length in days. 7 is the sweet spot: long enough to
  // smooth out weekend traffic patterns but short enough that a bad
  // placement doesn't drag on for weeks before the stats prove it's bad.
  const [days, setDays] = useState(7)
  const [sourceType, setSourceType] = useState<'context' | 'search' | ''>('context')
  const [minVisits, setMinVisits] = useState(3)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState<Sort>('visits')

  const [rows, setRows] = useState<PlacementRow[]>([])
  const [totalPlacements, setTotalPlacements] = useState(0)
  const [blockedCount, setBlockedCount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [busyPlacement, setBusyPlacement] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const qs = new URLSearchParams({
        days: String(days),
        source_type: sourceType,
        min_visits: String(minVisits),
        ...(search.trim() ? { search: search.trim() } : {}),
      })
      const res = await fetch(`/api/admin/placement-report?${qs}`, {
        cache: 'no-store',
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = (await res.json()) as {
        report: PlacementRow[]
        total_placements: number
        blocked_count: number
      }
      setRows(data.report)
      setTotalPlacements(data.total_placements)
      setBlockedCount(data.blocked_count)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [days, sourceType, minVisits, search])

  // Fire on filter changes with a tiny debounce for the search box.
  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0)
    return () => clearTimeout(t)
  }, [load, search])

  const sorted = useMemo(() => {
    const keys: Record<Sort, (r: PlacementRow) => number> = {
      visits: (r: PlacementRow) => r.visits,
      clicks: (r: PlacementRow) => r.clicks,
      ctr: (r: PlacementRow) => r.ctr_pct,
      bounce: (r: PlacementRow) => r.bounce_pct,
      risk: (r: PlacementRow) => r.avg_risk,
      datacenter: (r: PlacementRow) => r.datacenter_pct,
      suspicious: (r: PlacementRow) => r.suspicious_pct,
    }
    const key = keys[sort]
    return [...rows].sort((a, b) => key(b) - key(a))
  }, [rows, sort])

  // Derived: totals across the currently-visible rows. Useful as a "how
  // much of my budget is concentrated where" banner.
  const totals = useMemo(() => {
    const visits = sorted.reduce((s, r) => s + r.visits, 0)
    const clicks = sorted.reduce((s, r) => s + r.clicks, 0)
    const bounces = sorted.reduce((s, r) => s + r.bounces, 0)
    const dc = sorted.reduce((s, r) => s + r.datacenter_visits, 0)
    return {
      visits,
      clicks,
      bounces,
      dc,
      ctr: visits > 0 ? Math.round((clicks / visits) * 1000) / 10 : 0,
      bouncePct: visits > 0 ? Math.round((bounces / visits) * 1000) / 10 : 0,
    }
  }, [sorted])

  async function toggleBlock(row: PlacementRow) {
    setBusyPlacement(row.placement)
    try {
      if (row.blocked) {
        await fetch(
          `/api/admin/blocked-placements?placement=${encodeURIComponent(row.placement)}`,
          { method: 'DELETE' }
        )
      } else {
        const reason =
          row.clicks === 0 && row.visits >= 5
            ? `0 конверсий за ${days}д при ${row.visits} визитах`
            : row.bounce_pct >= 70
              ? `Отказы ${row.bounce_pct}%`
              : row.datacenter_pct >= 50
                ? `${row.datacenter_pct}% datacenter IP`
                : 'Помечено вручную'
        await fetch('/api/admin/blocked-placements', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            placement: row.placement,
            reason,
            stats: {
              visits: row.visits,
              clicks: row.clicks,
              ctr: row.ctr_pct,
              bounce: row.bounce_pct,
              avg_risk: row.avg_risk,
            },
          }),
        })
      }
      // Optimistic + refetch so the user sees the pill colour flip instantly
      // but totals at the top stay accurate.
      setRows((prev) =>
        prev.map((r) => (r.placement === row.placement ? { ...r, blocked: !r.blocked } : r))
      )
      setBlockedCount((c) => c + (row.blocked ? -1 : 1))
    } finally {
      setBusyPlacement(null)
    }
  }

  async function bulkBlockBad() {
    // "Заблокировать всё очевидно плохое": кликов 0, визитов ≥ min_visits×2,
    // и либо отказы ≥70%, либо datacenter ≥40%.
    const bad = sorted.filter(
      (r) =>
        !r.blocked &&
        r.clicks === 0 &&
        r.visits >= minVisits * 2 &&
        (r.bounce_pct >= 70 || r.datacenter_pct >= 40 || r.suspicious_pct >= 40)
    )
    if (bad.length === 0) return
    const ok = confirm(
      `Заблокировать ${bad.length} площадок?\n\n` +
        bad
          .slice(0, 10)
          .map((r) => `• ${r.placement} (${r.visits} визитов, 0 кликов)`)
          .join('\n') +
        (bad.length > 10 ? `\n… и ещё ${bad.length - 10}` : '')
    )
    if (!ok) return
    for (const r of bad) {
      await toggleBlock(r)
    }
  }

  async function copyBlockList() {
    const res = await fetch('/api/admin/blocked-placements', { cache: 'no-store' })
    const data = (await res.json()) as { items: { placement: string }[] }
    const text = data.items.map((i) => i.placement).join('\n')
    await navigator.clipboard.writeText(text)
    alert(
      `Скопировано ${data.items.length} площадок.\n\n` +
        'Вставь в Яндекс.Директ → Библиотека → Запрещённые площадки.'
    )
  }

  function exportCsv() {
    const header = [
      'placement',
      'source_type',
      'visits',
      'clicks',
      'ctr_pct',
      'bounce_pct',
      'datacenter_pct',
      'suspicious_pct',
      'avg_risk',
      'unique_ips',
      'first_seen',
      'last_seen',
      'blocked',
    ].join(',')
    const body = sorted
      .map((r) =>
        [
          r.placement,
          r.source_type ?? '',
          r.visits,
          r.clicks,
          r.ctr_pct,
          r.bounce_pct,
          r.datacenter_pct,
          r.suspicious_pct,
          r.avg_risk,
          r.unique_ips,
          r.first_seen,
          r.last_seen,
          r.blocked,
        ].join(',')
      )
      .join('\n')
    const blob = new Blob([header + '\n' + body], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `placements-${days}d-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      {/* ---------- Header ---------- */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-semibold text-white">Отчёт по площадкам</h2>
          <p className="text-sm text-[#8892a0] mt-1">
            Группировка кликов по макросу{' '}
            <code className="text-xs px-1 py-0.5 bg-[#0f172a] rounded border border-[#2a3f5f] text-[#60a5fa]">
              {'{source}'}
            </code>{' '}
            Яндекс.Директа. Для работы нужен шаблон URL в кампаниях.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={bulkBlockBad}
            className="px-3 py-2 text-sm bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-md flex items-center gap-2 transition-colors"
            title="0 кликов при ≥ min_visits×2 визитах и плохих метриках"
          >
            <Shield size={16} />
            Авто-блок
          </button>
          <button
            onClick={copyBlockList}
            className="px-3 py-2 text-sm bg-[#1a2947] hover:bg-[#243555] border border-[#2a3f5f] text-white rounded-md flex items-center gap-2 transition-colors"
          >
            <Copy size={16} />
            Скопировать блок-лист
          </button>
          <button
            onClick={exportCsv}
            className="px-3 py-2 text-sm bg-[#1a2947] hover:bg-[#243555] border border-[#2a3f5f] text-white rounded-md flex items-center gap-2 transition-colors"
          >
            <Download size={16} />
            CSV
          </button>
          <button
            onClick={load}
            disabled={loading}
            className="px-3 py-2 text-sm bg-[#1a2947] hover:bg-[#243555] border border-[#2a3f5f] text-white rounded-md flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <RefreshCw size={16} />
            )}
            Обновить
          </button>
        </div>
      </div>

      {/* ---------- Summary strip ---------- */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard label="Площадок" value={totalPlacements} hint={`за ${days}д`} />
        <StatCard
          label="Визитов всего"
          value={totals.visits.toLocaleString('ru')}
          hint={`${sorted.length} видно`}
        />
        <StatCard
          label="CTA-кликов"
          value={totals.clicks.toLocaleString('ru')}
          hint={`CTR ${totals.ctr}%`}
          good={totals.ctr > 3}
        />
        <StatCard
          label="Отказов"
          value={`${totals.bouncePct}%`}
          hint={`${totals.bounces} визитов`}
          bad={totals.bouncePct > 50}
        />
        <StatCard
          label="Заблокировано"
          value={blockedCount}
          hint="всего в списке"
        />
      </div>

      {/* ---------- Filters ---------- */}
      <div className="bg-[#0f172a] border border-[#2a3f5f] rounded-lg p-3 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 text-[#8892a0] text-xs">
          <Filter size={14} />
          Фильтры
        </div>

        <FilterChip label="Окно">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="bg-transparent text-white text-sm outline-none"
          >
            {WINDOW_OPTIONS.map((d) => (
              <option key={d} value={d} className="bg-[#0f172a]">
                {d}д
              </option>
            ))}
          </select>
        </FilterChip>

        <FilterChip label="Тип">
          <select
            value={sourceType}
            onChange={(e) => setSourceType(e.target.value as 'context' | 'search' | '')}
            className="bg-transparent text-white text-sm outline-none"
          >
            <option value="context" className="bg-[#0f172a]">
              РСЯ
            </option>
            <option value="search" className="bg-[#0f172a]">
              Поиск
            </option>
            <option value="" className="bg-[#0f172a]">
              всё
            </option>
          </select>
        </FilterChip>

        <FilterChip label="Мин. визитов">
          <input
            type="number"
            min={1}
            max={1000}
            value={minVisits}
            onChange={(e) => setMinVisits(Math.max(1, Number(e.target.value) || 1))}
            className="bg-transparent text-white text-sm outline-none w-14"
          />
        </FilterChip>

        <FilterChip label="Сортировка">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="bg-transparent text-white text-sm outline-none"
          >
            {(Object.keys(SORT_LABEL) as Sort[]).map((k) => (
              <option key={k} value={k} className="bg-[#0f172a]">
                {SORT_LABEL[k]}
              </option>
            ))}
          </select>
        </FilterChip>

        <div className="flex items-center gap-2 bg-[#1a2947] border border-[#2a3f5f] rounded-md px-3 py-1.5 flex-1 min-w-[200px]">
          <Search size={14} className="text-[#8892a0]" />
          <input
            type="text"
            placeholder="Поиск по площадке (напр. auto)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-white text-sm outline-none flex-1"
          />
        </div>
      </div>

      {/* ---------- Error ---------- */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-md p-3 text-sm">
          Ошибка загрузки: {error}
        </div>
      )}

      {/* ---------- Table ---------- */}
      <div className="bg-[#0f172a] border border-[#2a3f5f] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#16213e] text-[#8892a0] text-xs uppercase tracking-wide">
                <th className="px-3 py-2 text-left">Площадка</th>
                <th className="px-3 py-2 text-right">Визиты</th>
                <th className="px-3 py-2 text-right">Клики CTA</th>
                <th className="px-3 py-2 text-right">CTR</th>
                <th className="px-3 py-2 text-right">Отказы</th>
                <th className="px-3 py-2 text-right">DC IP</th>
                <th className="px-3 py-2 text-right">Подозр.</th>
                <th className="px-3 py-2 text-right">Риск</th>
                <th className="px-3 py-2 text-left">Гео / Устр.</th>
                <th className="px-3 py-2 text-center">Действие</th>
              </tr>
            </thead>
            <tbody>
              {sorted.length === 0 && !loading && (
                <tr>
                  <td colSpan={10} className="py-16 text-center text-[#8892a0]">
                    <div className="flex flex-col items-center gap-2">
                      <Filter size={24} className="opacity-40" />
                      <div>Нет данных по площадкам за выбранный период</div>
                      <div className="text-xs max-w-md">
                        Убедись что в URL-шаблоне каждой кампании Директа есть{' '}
                        <code className="text-[#60a5fa]">placement={'{source}'}</code>{' '}
                        и что уже были клики по объявлениям.
                      </div>
                    </div>
                  </td>
                </tr>
              )}
              {sorted.map((r) => (
                <tr
                  key={r.placement}
                  className={`border-t border-[#1a2947] hover:bg-[#16213e]/50 transition-colors ${
                    r.blocked ? 'opacity-50' : ''
                  }`}
                >
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono text-xs truncate max-w-[14rem] ${
                          r.blocked ? 'text-[#64748b] line-through' : 'text-white'
                        }`}
                        title={r.placement}
                      >
                        {r.placement}
                      </span>
                      {r.source_type === 'context' && (
                        <span className="text-[9px] px-1.5 py-0.5 bg-blue-500/10 text-blue-400 rounded uppercase">
                          рся
                        </span>
                      )}
                      {r.source_type === 'search' && (
                        <span className="text-[9px] px-1.5 py-0.5 bg-green-500/10 text-green-400 rounded uppercase">
                          поиск
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-[#4a5568] mt-0.5">
                      {r.unique_ips} уник. IP · с {formatDate(r.first_seen)}
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right text-white font-mono">
                    {r.visits}
                  </td>
                  <td className="px-3 py-2 text-right font-mono">
                    {r.clicks > 0 ? (
                      <span className="text-green-400">{r.clicks}</span>
                    ) : (
                      <span className="text-[#4a5568]">0</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right">
                    <MetricPill pct={r.ctr_pct} positive />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <MetricPill pct={r.bounce_pct} positive={false} threshold={50} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <MetricPill pct={r.datacenter_pct} positive={false} threshold={20} />
                  </td>
                  <td className="px-3 py-2 text-right">
                    <MetricPill pct={r.suspicious_pct} positive={false} threshold={30} />
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-xs">
                    <span
                      className={
                        r.avg_risk >= 70
                          ? 'text-red-400'
                          : r.avg_risk >= 40
                            ? 'text-yellow-400'
                            : 'text-[#8892a0]'
                      }
                    >
                      {r.avg_risk}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-[10px] text-[#8892a0]">
                    {r.countries?.join(', ') || '—'}
                    {r.devices && r.devices.length > 0 && (
                      <div className="text-[#4a5568]">{r.devices.join(' · ')}</div>
                    )}
                  </td>
                  <td className="px-3 py-2 text-center">
                    <button
                      onClick={() => toggleBlock(r)}
                      disabled={busyPlacement === r.placement}
                      className={`px-2 py-1 text-xs rounded-md inline-flex items-center gap-1 transition-colors disabled:opacity-50 ${
                        r.blocked
                          ? 'bg-green-500/10 hover:bg-green-500/20 text-green-400 border border-green-500/30'
                          : 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {busyPlacement === r.placement ? (
                        <Loader2 size={12} className="animate-spin" />
                      ) : r.blocked ? (
                        <>
                          <CheckCircle2 size={12} /> Разблок.
                        </>
                      ) : (
                        <>
                          <Ban size={12} /> Блок
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function StatCard({
  label,
  value,
  hint,
  good,
  bad,
}: {
  label: string
  value: string | number
  hint?: string
  good?: boolean
  bad?: boolean
}) {
  return (
    <div className="bg-[#0f172a] border border-[#2a3f5f] rounded-lg p-3">
      <div className="text-[10px] text-[#8892a0] uppercase tracking-wide">{label}</div>
      <div
        className={`text-xl font-semibold mt-1 flex items-center gap-1 ${
          good ? 'text-green-400' : bad ? 'text-red-400' : 'text-white'
        }`}
      >
        {value}
        {good && <TrendingUp size={14} />}
        {bad && <TrendingDown size={14} />}
      </div>
      {hint && <div className="text-[10px] text-[#4a5568] mt-0.5">{hint}</div>}
    </div>
  )
}

function FilterChip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 bg-[#1a2947] border border-[#2a3f5f] rounded-md px-3 py-1.5">
      <span className="text-[10px] text-[#8892a0] uppercase tracking-wide">{label}</span>
      {children}
    </div>
  )
}

function MetricPill({
  pct,
  positive,
  threshold = 0,
}: {
  pct: number
  positive: boolean
  threshold?: number
}) {
  // `positive = true` means higher is better (CTR). false = lower is better
  // (bounce, datacenter). Colour logic encodes this so the admin can scan.
  const bad = positive ? pct < threshold : pct >= threshold
  const neutral = pct === 0 && !positive
  const colour = neutral
    ? 'text-[#4a5568]'
    : bad
      ? 'text-red-400'
      : positive && pct > 0
        ? 'text-green-400'
        : 'text-[#8892a0]'
  return <span className={`font-mono text-xs ${colour}`}>{pct}%</span>
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso)
    return d.toLocaleDateString('ru', { day: '2-digit', month: '2-digit' })
  } catch {
    return iso
  }
}
