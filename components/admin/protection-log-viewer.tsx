'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  History,
  Bot,
  Monitor,
  Server,
  Ban,
  RefreshCw,
  Search,
  Trash2,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  X,
  Zap,
  Info,
  Activity,
  CheckCircle2,
  XCircle,
} from 'lucide-react'

type Reason = 'ad_bot' | 'desktop' | 'datacenter' | 'blacklist'

interface LogRow {
  id: number
  blocked_at: string
  ip_address: string | null
  reason: Reason
  reason_detail: string | null
  user_agent: string | null
  referer: string | null
  accept_language: string | null
  country: string | null
  city: string | null
  path: string | null
}

interface LogResponse {
  rows: LogRow[]
  total: number
  stats_7d: Record<string, number>
  limit: number
  offset: number
}

// Centralised styling + labels for each block reason. Keeping this in one
// place means the summary cards, the badges in the table, and the filter
// buttons all stay consistent as new reasons get added later.
const REASON_META: Record<
  Reason,
  { label: string; color: string; bg: string; icon: typeof Bot }
> = {
  ad_bot: {
    label: 'Рекламный бот',
    color: '#22c55e',
    bg: 'rgba(34,197,94,0.15)',
    icon: Bot,
  },
  desktop: {
    label: 'ПК-трафик',
    color: '#06b6d4',
    bg: 'rgba(6,182,212,0.15)',
    icon: Monitor,
  },
  datacenter: {
    label: 'Датацентр',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.15)',
    icon: Server,
  },
  blacklist: {
    label: 'Блэклист',
    color: '#ef4444',
    bg: 'rgba(239,68,68,0.15)',
    icon: Ban,
  },
}

const PAGE_SIZE = 50

export default function ProtectionLogViewer() {
  const [data, setData] = useState<LogResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [reasonFilter, setReasonFilter] = useState<Reason | null>(null)
  // Two-tier filter state: the `Input` version is bound to the <input>,
  // the applied version drives the API request. Without this split, every
  // keystroke triggered a fetch (and 11-character IP = 11 HTTP roundtrips
  // with racey out-of-order responses).
  const [ipInput, setIpInput] = useState('')
  const [ipFilter, setIpFilter] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [activeQuery, setActiveQuery] = useState('')
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [diag, setDiag] = useState<any | null>(null)
  const [diagLoading, setDiagLoading] = useState(false)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<LogRow | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const params = new URLSearchParams()
      params.set('limit', String(PAGE_SIZE))
      params.set('offset', String(page * PAGE_SIZE))
      if (reasonFilter) params.set('reason', reasonFilter)
      if (ipFilter) params.set('ip', ipFilter)
      if (activeQuery) params.set('q', activeQuery)

      const res = await fetch(`/api/admin/protection-log?${params.toString()}`)
      if (res.status === 401) {
        setError('Сессия истекла — войди заново.')
        return
      }
      const json = await res.json()
      if (!res.ok) {
        setError(json?.error || 'Ошибка загрузки')
        return
      }
      setData(json)
    } catch {
      setError('Сбой подключения к серверу')
    } finally {
      setLoading(false)
    }
  }, [page, reasonFilter, ipFilter, activeQuery])

  useEffect(() => {
    load()
  }, [load])

  // When filters change, jump back to page 0 so the admin doesn't see an
  // empty list because the filtered result has fewer pages than the previous.
  const setFilter = (r: Reason | null) => {
    setReasonFilter(r)
    setPage(0)
  }

  // Commits both the free-text query and the IP filter in a single render,
  // so the useCallback-driven load() fires exactly ONCE per user action.
  const applySearch = () => {
    setActiveQuery(searchInput.trim())
    setIpFilter(ipInput.trim())
    setPage(0)
  }

  const clearSearch = () => {
    setSearchInput('')
    setActiveQuery('')
    setIpInput('')
    setIpFilter('')
    setPage(0)
  }

  // Creates a synthetic "TEST ENTRY" row via the dedicated endpoint and
  // immediately reloads the list. If the INSERT fails (e.g. migration not
  // applied), the endpoint returns the actual DB error — surfaced here so
  // the admin sees EXACTLY why instead of staring at an empty journal.
  const insertTestEntry = async () => {
    setError('')
    try {
      const res = await fetch('/api/admin/protection-log/test', { method: 'POST' })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        const detail = json?.detail ? ` (${json.detail})` : ''
        const hint = json?.hint ? `\n\n${json.hint}` : ''
        setError(`${json?.error || 'Ошибка создания тестовой записи'}${detail}${hint}`)
        return
      }
      // Drop back to page 0 so the brand-new test row is visible at the top
      // of the freshly-loaded first page.
      setPage(0)
      await load()
    } catch {
      setError('Сбой подключения к серверу при создании тестовой записи')
    }
  }

  // Fetches a full pipeline diagnostic: live DB toggles (no cache), what the
  // server sees about the admin's request, a simulated decision from
  // page.tsx's rules, and protection_log table health. Opens the modal with
  // the result. If the endpoint itself fails, we show whatever message the
  // server returned — useful for "migration not applied" / "permissions" cases.
  const runDiagnostics = async () => {
    setError('')
    setDiagLoading(true)
    try {
      const res = await fetch('/api/admin/protection-log/debug', { cache: 'no-store' })
      const json = await res.json().catch(() => null)
      if (!res.ok || !json?.ok) {
        setError(json?.error || `Диагностика вернула ошибку (HTTP ${res.status})`)
        setDiagLoading(false)
        return
      }
      setDiag(json)
    } catch (e) {
      setError(`Не удалось запустить диагностику: ${e instanceof Error ? e.message : e}`)
    } finally {
      setDiagLoading(false)
    }
  }

  const purgeAll = async () => {
    if (
      !confirm(
        'Полностью очистить журнал срабатываний? Действие необратимо — вся история будет удалена.'
      )
    )
      return
    const res = await fetch('/api/admin/protection-log?all=1', { method: 'DELETE' })
    if (res.ok) {
      setPage(0)
      await load()
    } else {
      alert('Не удалось очистить журнал')
    }
  }

  const purgeOld = async () => {
    if (!confirm('Удалить записи старше 7 дней?')) return
    const res = await fetch('/api/admin/protection-log?older_than=7', { method: 'DELETE' })
    if (res.ok) {
      await load()
    } else {
      alert('Не удалось удалить записи')
    }
  }

  const fmtDate = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }

  const total = data?.total ?? 0
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  const stats = data?.stats_7d ?? { ad_bot: 0, desktop: 0, datacenter: 0, blacklist: 0, total: 0 }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(99,102,241,0.15)' }}
          >
            <History className="w-6 h-6" style={{ color: '#818cf8' }} />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white">Журнал срабатываний защит</h2>
            <p className="text-[#8892a0] text-sm mt-1">
              Каждая строка — один заблокированный посетитель. Храним 30 дней, старые записи удаляются
              автоматически.
            </p>
          </div>
        </div>

        {/* Stats for last 7 days — gives a quick feel for what's coming in */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-6">
          <StatCard label="Всего за 7 дней" value={stats.total} color="#818cf8" />
          {(['ad_bot', 'desktop', 'datacenter', 'blacklist'] as Reason[]).map((r) => {
            const meta = REASON_META[r]
            return (
              <StatCard
                key={r}
                label={meta.label}
                value={stats[r] ?? 0}
                color={meta.color}
                icon={meta.icon}
              />
            )
          })}
        </div>
      </div>

      {/* Filters + actions */}
      <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
        <div className="flex flex-wrap gap-2 mb-4">
          <FilterChip
            label="Все причины"
            active={reasonFilter === null}
            color="#8892a0"
            onClick={() => setFilter(null)}
          />
          {(['ad_bot', 'desktop', 'datacenter', 'blacklist'] as Reason[]).map((r) => {
            const meta = REASON_META[r]
            return (
              <FilterChip
                key={r}
                label={meta.label}
                active={reasonFilter === r}
                color={meta.color}
                onClick={() => setFilter(r)}
              />
            )
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto_auto] gap-2">
          <div className="relative">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#8892a0]"
              aria-hidden
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && applySearch()}
              placeholder="Поиск в UA и детали (Enter)"
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] text-sm"
            />
          </div>
          <input
            type="text"
            value={ipInput}
            onChange={(e) => setIpInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && applySearch()}
            placeholder="Фильтр по IP"
            className="px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white font-mono placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] text-sm"
          />
          <button
            onClick={applySearch}
            className="px-4 py-2 rounded-lg bg-[#ff6b35] hover:bg-[#e94560] text-white text-sm font-semibold transition-colors"
          >
            Искать
          </button>
          <button
            onClick={clearSearch}
            className="px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-[#8892a0] hover:text-white text-sm transition-colors"
          >
            Сброс
          </button>
        </div>

        {/* Destructive actions */}
        <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[#2a3f5f]">
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0f3460] border border-[#2a3f5f] text-[#8892a0] hover:text-white text-xs transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Обновить
          </button>
          <button
            onClick={runDiagnostics}
            disabled={diagLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#06b6d4]/10 border border-[#06b6d4]/40 text-[#06b6d4] hover:bg-[#06b6d4]/20 text-xs transition-colors disabled:opacity-60"
            title="Показать что сервер видит о твоём текущем запросе и состоянии БД"
          >
            <Activity className={`w-3.5 h-3.5 ${diagLoading ? 'animate-pulse' : ''}`} />
            Диагностика
          </button>
          <button
            onClick={purgeOld}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 text-xs transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Удалить старше 7 дней
          </button>
          <button
            onClick={purgeAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Очистить журнал
          </button>
        </div>
      </div>

      {/* Errors. Using items-start + whitespace-pre-line so that multi-line
          diagnostic messages from the test-insert endpoint (detail + hint)
          render on separate lines instead of collapsing into one wall of text. */}
      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 text-sm whitespace-pre-line">
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
        {!data ? (
          <p className="text-center text-[#8892a0] py-8">Загрузка...</p>
        ) : data.rows.length === 0 ? (
          total === 0 ? (
            // First-time / fully-empty state. Explains WHY the list may be
            // empty (journal logs blocks, not visits) and gives a one-click
            // way to confirm the pipeline works end-to-end — eliminates the
            // "did I wire it up wrong?" confusion.
            <div className="py-6 px-4 space-y-4">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-[#0f3460]/40 border border-[#2a3f5f]">
                <Info className="w-5 h-5 mt-0.5 flex-shrink-0 text-[#06b6d4]" />
                <div className="text-sm text-[#d1d8e0] leading-relaxed">
                  <div className="text-white font-semibold mb-1">Журнал пока пуст</div>
                  <p className="mb-2">
                    Сюда записываются только посетители, которых <strong>фактически заблокировала</strong>{' '}
                    одна из защит: рекламный бот, IP из датацентра, IP из блэклиста или ПК-юзер
                    (если включён тумблер).
                  </p>
                  <p className="text-[#8892a0]">
                    Обычные заходы живых юзеров с телефонов и ПК здесь <strong>не отображаются</strong> —
                    это не аналитика посещений, а история срабатываний защиты.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <button
                  onClick={insertTestEntry}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#ff6b35] hover:bg-[#ff8555] text-white font-medium text-sm transition-colors"
                >
                  <Zap className="w-4 h-4" />
                  Создать тестовую запись
                </button>
                <span className="text-xs text-[#8892a0]">
                  Проверит что журнал пишется в БД. Безопасно удалить потом кнопкой &laquo;Очистить&raquo;.
                </span>
              </div>
            </div>
          ) : (
            <p className="text-center text-[#8892a0] py-8">
              По выбранным фильтрам ничего не найдено.
            </p>
          )
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[#8892a0] text-left border-b border-[#2a3f5f]">
                    <th className="pb-2 font-medium">Время</th>
                    <th className="pb-2 font-medium">Причина</th>
                    <th className="pb-2 font-medium">IP</th>
                    <th className="pb-2 font-medium">Гео</th>
                    <th className="pb-2 font-medium">User-Agent</th>
                    <th className="pb-2 font-medium text-right">Детали</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row) => {
                    const meta = REASON_META[row.reason]
                    const Icon = meta.icon
                    return (
                      <tr
                        key={row.id}
                        className="border-b border-[#2a3f5f]/50 hover:bg-[#0f3460]/40 transition-colors cursor-pointer"
                        onClick={() => setSelected(row)}
                      >
                        <td className="py-3 text-[#8892a0] whitespace-nowrap">
                          {fmtDate(row.blocked_at)}
                        </td>
                        <td className="py-3">
                          <span
                            className="inline-flex items-center gap-1.5 px-2 py-1 rounded text-xs font-semibold"
                            style={{ backgroundColor: meta.bg, color: meta.color }}
                          >
                            <Icon className="w-3 h-3" />
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3 font-mono text-white text-xs">
                          {row.ip_address || <span className="text-[#8892a0]">—</span>}
                        </td>
                        <td className="py-3 text-[#8892a0] text-xs">
                          {[row.city, row.country].filter(Boolean).join(', ') || '—'}
                        </td>
                        <td className="py-3 text-[#8892a0] text-xs max-w-[320px] truncate">
                          {row.user_agent || '—'}
                        </td>
                        <td className="py-3 text-right">
                          <span className="text-xs text-[#ff6b35] hover:underline">Открыть</span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#2a3f5f]">
              <div className="text-xs text-[#8892a0]">
                Показано {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} из {total}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                  className="p-1.5 rounded-md bg-[#0f3460] border border-[#2a3f5f] text-[#8892a0] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  aria-label="Назад"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs text-[#8892a0] min-w-[60px] text-center">
                  {page + 1} / {totalPages}
                </span>
                <button
                  onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                  disabled={page >= totalPages - 1}
                  className="p-1.5 rounded-md bg-[#0f3460] border border-[#2a3f5f] text-[#8892a0] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                  aria-label="Вперёд"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Detail modal */}
      {selected && <DetailModal row={selected} onClose={() => setSelected(null)} />}

      {/* Diagnostics modal — one-click state dump. Surfaces the real reason
          the journal might look empty: toggles off, cookie bypass, stale pm2,
          missing migration, etc. */}
      {diag && <DiagnosticsModal data={diag} onClose={() => setDiag(null)} />}
    </div>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function DiagnosticsModal({ data, onClose }: { data: any; onClose: () => void }) {
  const req = data.your_request ?? {}
  const toggles = data.db_toggles_live ?? {}
  const table = data.protection_log_table ?? {}
  const outcome = data.simulated_outcome ?? {}
  const proc = data.process ?? {}

  const outcomeColor =
    outcome.action === 'landl' ? '#ef4444' : outcome.action === 'probe' ? '#f59e0b' : '#22c55e'
  const outcomeLabel =
    outcome.action === 'landl'
      ? 'Был бы заблокирован → landl + запись в журнал'
      : outcome.action === 'probe'
      ? 'Был бы отдан probe-скрипт → запись будет после reload'
      : 'Пропущен как живой юзер → записи НЕ будет'

  const Row = ({
    label,
    value,
    mono = false,
  }: {
    label: string
    value: React.ReactNode
    mono?: boolean
  }) => (
    <div className="grid grid-cols-[160px_1fr] gap-3 py-1.5 border-b border-[#2a3f5f]/50 last:border-0">
      <div className="text-xs text-[#8892a0]">{label}</div>
      <div className={`text-sm text-white ${mono ? 'font-mono break-all' : ''}`}>{value}</div>
    </div>
  )

  const Bool = ({ v }: { v: boolean }) =>
    v ? (
      <span className="inline-flex items-center gap-1 text-green-400">
        <CheckCircle2 className="w-3.5 h-3.5" /> ВКЛ
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-red-400">
        <XCircle className="w-3.5 h-3.5" /> ВЫКЛ
      </span>
    )

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#16213e] border border-[#2a3f5f] rounded-lg max-w-3xl w-full my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-[#2a3f5f]">
          <div className="flex items-center gap-3">
            <Activity className="w-5 h-5 text-[#06b6d4]" />
            <h3 className="text-lg font-bold text-white">Диагностика журнала защит</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-md text-[#8892a0] hover:text-white hover:bg-[#0f3460] transition-colors"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Outcome banner — biggest, most actionable piece of info */}
          <div
            className="p-4 rounded-lg border"
            style={{ background: `${outcomeColor}15`, borderColor: `${outcomeColor}55` }}
          >
            <div className="text-xs uppercase tracking-wide mb-1" style={{ color: outcomeColor }}>
              Результат для твоего текущего запроса
            </div>
            <div className="text-white font-semibold">{outcomeLabel}</div>
            <div className="text-sm text-[#d1d8e0] mt-1">{outcome.reason}</div>
          </div>

          {/* Tumblers from DB (cache-bypass) */}
          <section>
            <h4 className="text-white font-semibold mb-2 text-sm">Тумблеры в БД (без кэша)</h4>
            {toggles.error ? (
              <div className="p-3 rounded bg-red-500/15 border border-red-500/40 text-red-400 text-sm">
                Не удалось прочитать site_settings: {String(toggles.error)}
              </div>
            ) : (
              <div className="bg-[#0f3460]/40 rounded-lg p-3">
                <Row label="Мастер-защита" value={<Bool v={!!toggles.protection_master_enabled} />} />
                <Row label="Блок рекламных ботов" value={<Bool v={!!toggles.ad_bot_blocking_enabled} />} />
                <Row label="Блок ПК-трафика" value={<Bool v={!!toggles.desktop_blocking_enabled} />} />
                <Row label="Блок датацентров" value={<Bool v={!!toggles.datacenter_protection_enabled} />} />
                <Row label="IP-блэклист" value={<Bool v={!!toggles.ip_blacklist_enabled} />} />
                <Row label="Активный лендинг" value={String(toggles.active_landing ?? '—')} />
              </div>
            )}
          </section>

          {/* What the server sees about the admin's request */}
          <section>
            <h4 className="text-white font-semibold mb-2 text-sm">Твой запрос глазами сервера</h4>
            <div className="bg-[#0f3460]/40 rounded-lg p-3">
              <Row label="IP-адрес" value={req.ip ?? '—'} mono />
              <Row label="User-Agent" value={<span className="text-xs">{req.user_agent ?? '—'}</span>} mono />
              <Row
                label="Cookie dev"
                value={
                  req.dev_cookie
                    ? `${req.dev_cookie} (${req.dev_cookie === 't' ? 'tablet — пропустит' : 'desktop'})`
                    : '— (не установлен)'
                }
                mono
              />
              <Row label="Определён как ПК" value={<Bool v={!!req.is_desktop_ua} />} />
              <Row label="iPad/Mac неоднозначность" value={<Bool v={!!req.is_ambiguous_ipad_mac} />} />
              <Row
                label="Совпадает с ad-bot regex"
                value={req.matches_ad_bot_regex ? `ДА (${req.ad_bot_match})` : 'нет'}
              />
            </div>
          </section>

          {/* Table health */}
          <section>
            <h4 className="text-white font-semibold mb-2 text-sm">Таблица protection_log</h4>
            {!table.exists ? (
              <div className="p-3 rounded bg-red-500/15 border border-red-500/40 text-red-400 text-sm whitespace-pre-line">
                Таблица недоступна: {table.error}
                {'\n\n'}
                Накатить миграцию: cat scripts/016_protection_log.sql | sudo -u postgres psql myapp_db
              </div>
            ) : (
              <div className="bg-[#0f3460]/40 rounded-lg p-3">
                <Row label="Всего записей" value={String(table.total_rows ?? 0)} />
                <Row label="За последние 24 часа" value={String(table.last_24h_rows ?? 0)} />
                {Array.isArray(table.latest_rows) && table.latest_rows.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-[#2a3f5f]/50">
                    <div className="text-xs text-[#8892a0] mb-2">Последние 5 записей:</div>
                    <div className="space-y-1 font-mono text-xs text-[#d1d8e0]">
                      {table.latest_rows.map(
                        (r: {
                          id: number
                          blocked_at: string
                          ip_address: string | null
                          reason: string
                          reason_detail: string | null
                        }) => (
                          <div key={r.id} className="truncate">
                            <span className="text-[#8892a0]">
                              {new Date(r.blocked_at).toLocaleString('ru-RU')}
                            </span>{' '}
                            · {r.reason} · {r.ip_address ?? '—'} · {r.reason_detail ?? ''}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Process */}
          <section>
            <h4 className="text-white font-semibold mb-2 text-sm">Node.js процесс</h4>
            <div className="bg-[#0f3460]/40 rounded-lg p-3">
              <Row label="Версия Node" value={proc.node_version ?? '—'} />
              <Row
                label="Uptime"
                value={`${proc.uptime_seconds ?? 0} сек (${Math.round(
                  (proc.uptime_seconds ?? 0) / 60
                )} мин)`}
              />
              <Row
                label="Новый код задеплоен"
                value={
                  <span className="inline-flex items-center gap-1 text-green-400">
                    <CheckCircle2 className="w-3.5 h-3.5" /> да (этот эндпоинт отвечает)
                  </span>
                }
              />
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  color,
  icon: Icon,
}: {
  label: string
  value: number
  color: string
  icon?: typeof Bot
}) {
  return (
    <div
      className="p-3 rounded-lg border"
      style={{ backgroundColor: `${color}0d`, borderColor: `${color}33` }}
    >
      <div className="flex items-center gap-1.5 text-xs text-[#8892a0] mb-1">
        {Icon && <Icon className="w-3.5 h-3.5" style={{ color }} />}
        {label}
      </div>
      <div className="text-2xl font-bold" style={{ color }}>
        {value.toLocaleString('ru-RU')}
      </div>
    </div>
  )
}

function FilterChip({
  label,
  active,
  color,
  onClick,
}: {
  label: string
  active: boolean
  color: string
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-full text-xs font-semibold transition-colors"
      style={{
        backgroundColor: active ? `${color}26` : 'transparent',
        color: active ? color : '#8892a0',
        border: `1px solid ${active ? `${color}66` : '#2a3f5f'}`,
      }}
    >
      {label}
    </button>
  )
}

function DetailModal({ row, onClose }: { row: LogRow; onClose: () => void }) {
  const meta = REASON_META[row.reason]
  const Icon = meta.icon

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#16213e] border border-[#2a3f5f] rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-[#16213e] border-b border-[#2a3f5f] p-5 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: meta.bg }}
            >
              <Icon className="w-5 h-5" style={{ color: meta.color }} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">{meta.label}</h3>
              <p className="text-xs text-[#8892a0] mt-0.5">
                {new Date(row.blocked_at).toLocaleString('ru-RU')}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-[#8892a0] hover:text-white transition-colors"
            aria-label="Закрыть"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3 text-sm">
          <DetailRow label="IP-адрес" value={row.ip_address} mono />
          <DetailRow
            label="Причина (деталь)"
            value={row.reason_detail}
            accent={meta.color}
          />
          <DetailRow label="Страна" value={row.country} />
          <DetailRow label="Город" value={row.city} />
          <DetailRow label="Путь" value={row.path} mono />
          <DetailRow label="Referer" value={row.referer} mono />
          <DetailRow label="Accept-Language" value={row.accept_language} mono />
          <DetailRow label="User-Agent" value={row.user_agent} mono wrap />
        </div>
      </div>
    </div>
  )
}

function DetailRow({
  label,
  value,
  mono,
  wrap,
  accent,
}: {
  label: string
  value: string | null
  mono?: boolean
  wrap?: boolean
  accent?: string
}) {
  return (
    <div className="grid grid-cols-[140px_1fr] gap-3">
      <div className="text-xs text-[#8892a0] uppercase tracking-wide pt-0.5">{label}</div>
      <div
        className={`${mono ? 'font-mono text-xs' : 'text-sm'} ${wrap ? 'break-all' : ''}`}
        style={{ color: accent || '#fff' }}
      >
        {value || <span className="text-[#8892a0]">—</span>}
      </div>
    </div>
  )
}
