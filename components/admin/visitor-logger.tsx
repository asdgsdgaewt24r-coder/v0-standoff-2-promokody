'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Download, Filter, RefreshCw, Search, Trash2, Ban, Tag, FileText, Copy, Check, AlertTriangle, X } from 'lucide-react'
// Pure functions — safe to import into a client bundle. Used as a
// fallback when the server row has traffic_source=NULL (rows inserted
// before the latest deploy or before migration 201 ran).
import { classifyTrafficSource, extractHost } from '@/lib/traffic-source'

interface LogRow {
  id: string
  created_at: string
  ip: string
  ip_chain: string | null
  country: string | null
  region: string | null
  city: string | null
  isp: string | null
  asn: string | null
  is_datacenter: boolean | null
  user_agent: string | null
  device_type: string | null
  browser: string | null
  os: string | null
  screen_width: number | null
  screen_height: number | null
  timezone: string | null
  language: string | null
  touch_support: boolean | null
  page_url: string | null
  referrer: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  yclid: string | null
  gclid: string | null
  landing_type: string | null
  // First-touch attribution — set on every row to the values from the
  // session's landing page-view so internal navigations still show
  // the real origin.
  original_referrer: string | null
  original_page_url: string | null
  original_utm_source: string | null
  original_utm_medium: string | null
  original_utm_campaign: string | null
  original_utm_content: string | null
  original_utm_term: string | null
  original_yclid: string | null
  original_gclid: string | null
  referrer_host: string | null
  traffic_source: string | null
  // Yandex.Direct dynamic URL macros — populated whenever the landing
  // URL contained ?placement={source}&position_type=... from Direct's
  // tracking template. Lets the admin see the exact RSA domain where
  // the ad was shown (e.g. "auto.ru") without relying on referrer.
  ad_placement: string | null
  ad_source_type: string | null
  ad_position_type: string | null
  ad_device_type: string | null
  ad_region_name: string | null
  ad_campaign_name: string | null
  ad_ad_id: string | null
  ad_keyword: string | null
  clicked: boolean
  first_click_ms: number | null
  time_on_page_ms: number | null
  mouse_moves: number
  scroll_depth: number | null
  labels: string[]
  risk_score: number
  is_blocked: boolean
  notes: string | null
}

interface Facets {
  all_labels: string[] | null
  countries: string[] | null
  sources: string[] | null
  campaigns: string[] | null
  landings: string[] | null
}

interface Filters {
  from: string
  to: string
  labels: string[]
  device: string
  landing: string
  country: string
  utm_source: string
  utm_campaign: string
  ip: string
  min_risk: string
  clicked: string
  search: string
  traffic_source: string
  referrer_host: string
  // Filter by Yandex.Direct RSA placement domain. Accepts substring
  // (`yandex.ru`, `auto`, etc) for quick drill-down on scam placements.
  ad_placement: string
  // Filter by {source_type} — "search" or "context" — to isolate RSA
  // traffic (the source of 90% of click fraud) from search traffic.
  ad_source_type: string
}

const EMPTY_FILTERS: Filters = {
  from: '',
  to: '',
  labels: [],
  device: '',
  landing: '',
  country: '',
  utm_source: '',
  utm_campaign: '',
  ip: '',
  min_risk: '',
  clicked: '',
  search: '',
  traffic_source: '',
  referrer_host: '',
  ad_placement: '',
  ad_source_type: '',
}

const LABEL_COLORS: Record<string, string> = {
  'bot':                'bg-red-500/20 text-red-300 border-red-500/40',
  'search-bot':         'bg-red-500/20 text-red-300 border-red-500/40',
  'social-preview':     'bg-blue-500/20 text-blue-300 border-blue-500/40',
  'ua-missing':         'bg-red-500/20 text-red-300 border-red-500/40',
  'yandex-no-yclid':    'bg-orange-500/20 text-orange-300 border-orange-500/40',
  'google-no-gclid':    'bg-orange-500/20 text-orange-300 border-orange-500/40',
  'no-referer-from-ad': 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
  'proxy-chain':        'bg-purple-500/20 text-purple-300 border-purple-500/40',
  'datacenter-ip':      'bg-purple-500/20 text-purple-300 border-purple-500/40',
  'fake-mobile':        'bg-orange-500/20 text-orange-300 border-orange-500/40',
  'fake-desktop':       'bg-orange-500/20 text-orange-300 border-orange-500/40',
  'tz-lang-mismatch':   'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
  '1-core-cpu':         'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
  'repeat-ip':          'bg-red-500/20 text-red-300 border-red-500/40',
  'fast-click':         'bg-red-500/20 text-red-300 border-red-500/40',
  'no-mouse':           'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
  'insta-bounce':       'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
}

export default function VisitorLogger() {
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const [rows, setRows] = useState<LogRow[]>([])
  const [total, setTotal] = useState(0)
  const [facets, setFacets] = useState<Facets>({
    all_labels: [],
    countries: [],
    sources: [],
    campaigns: [],
    landings: [],
  })
  const [loading, setLoading] = useState(false)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [offset, setOffset] = useState(0)
  const [exportMenuOpen, setExportMenuOpen] = useState(false)
  const [detail, setDetail] = useState<LogRow | null>(null)
  const [copied, setCopied] = useState(false)
  // Purge modal state — kept here instead of a separate component so
  // it has direct access to load() and can re-fetch after wiping.
  const [purgeOpen, setPurgeOpen] = useState(false)
  const [purgeBusy, setPurgeBusy] = useState(false)
  const [purgeConfirm, setPurgeConfirm] = useState('')

  const LIMIT = 100

  // Build a query-string from the current filter state for both the
  // list fetch and the export downloads — one source of truth so the
  // export always downloads exactly what you see.
  const buildQS = useCallback((extra: Record<string, string> = {}): string => {
    const p = new URLSearchParams()
    if (filters.from) p.set('from', new Date(filters.from).toISOString())
    if (filters.to) p.set('to', new Date(filters.to).toISOString())
    if (filters.labels.length) p.set('labels', filters.labels.join(','))
    if (filters.device) p.set('device', filters.device)
    if (filters.landing) p.set('landing', filters.landing)
    if (filters.country) p.set('country', filters.country)
    if (filters.utm_source) p.set('utm_source', filters.utm_source)
    if (filters.utm_campaign) p.set('utm_campaign', filters.utm_campaign)
    if (filters.ip) p.set('ip', filters.ip)
    if (filters.min_risk) p.set('min_risk', filters.min_risk)
    if (filters.clicked) p.set('clicked', filters.clicked)
    if (filters.search) p.set('search', filters.search)
    if (filters.traffic_source) p.set('traffic_source', filters.traffic_source)
    if (filters.referrer_host) p.set('referrer_host', filters.referrer_host)
    if (filters.ad_placement) p.set('ad_placement', filters.ad_placement)
    if (filters.ad_source_type) p.set('ad_source_type', filters.ad_source_type)
    Object.entries(extra).forEach(([k, v]) => p.set(k, v))
    return p.toString()
  }, [filters])

  const load = useCallback(async (nextOffset: number = 0) => {
    setLoading(true)
    try {
      const qs = buildQS({ limit: String(LIMIT), offset: String(nextOffset) })
      const res = await fetch(`/api/admin/visitor-logs?${qs}`, { cache: 'no-store' })
      const data = await res.json()
      if (res.ok) {
        setRows(data.rows || [])
        setTotal(data.total || 0)
        setFacets(data.facets || {})
        setOffset(nextOffset)
        setSelected(new Set())
      }
    } finally {
      setLoading(false)
    }
  }, [buildQS])

  useEffect(() => { load(0) }, [load])

  const toggleLabel = (l: string) => {
    setFilters((f) => ({
      ...f,
      labels: f.labels.includes(l) ? f.labels.filter((x) => x !== l) : [...f.labels, l],
    }))
  }

  const download = (format: 'csv' | 'ips', unique = true) => {
    const qs = buildQS({ format, limit: '100000', unique_ips: unique ? 'true' : 'false' })
    window.location.href = `/api/admin/visitor-logs?${qs}`
    setExportMenuOpen(false)
  }

  const copyIps = async () => {
    const qs = buildQS({ format: 'ips', limit: '100000', unique_ips: 'true' })
    const res = await fetch(`/api/admin/visitor-logs?${qs}`, { cache: 'no-store' })
    const text = await res.text()
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
    setExportMenuOpen(false)
  }

  // Danger-zone purge. `scope` matches the API contract in
  // /api/admin/visitor-logs/purge. We re-load from offset 0 after a
  // successful purge so the UI doesn't stay paginated past the new
  // (smaller) total.
  const runPurge = async (scope: string, days?: number) => {
    setPurgeBusy(true)
    try {
      const res = await fetch('/api/admin/visitor-logs/purge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope, days }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        alert(`Не удалось очистить: ${data.error || res.status}`)
        return
      }
      setPurgeOpen(false)
      setPurgeConfirm('')
      setSelected(new Set())
      await load(0)
    } finally {
      setPurgeBusy(false)
    }
  }

  const doBulkAction = async (action: string, extra: Record<string, unknown> = {}) => {
    if (selected.size === 0) {
      alert('Ничего не выбрано')
      return
    }
    const confirmMsg = action === 'delete' ? `Удалить ${selected.size} запис(и)ей?` : null
    if (confirmMsg && !confirm(confirmMsg)) return

    await fetch('/api/admin/visitor-logs/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ids: Array.from(selected), ...extra }),
    })
    await load(offset)
  }

  const allVisible = rows.length > 0 && rows.every((r) => selected.has(r.id))
  const toggleAll = () => {
    if (allVisible) setSelected(new Set())
    else setSelected(new Set(rows.map((r) => r.id)))
  }
  const toggleOne = (id: string) => {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setSelected(next)
  }

  const riskColor = (n: number) =>
    n >= 70 ? '#ef4444' : n >= 40 ? '#f59e0b' : n >= 20 ? '#eab308' : '#22c55e'

  // Short pill label for the traffic-source column — kept compact so
  // the table stays narrow on laptop screens.
  const trafficSourceShort = (s: string | null): string => {
    switch (s) {
      case 'yandex_direct':  return 'Директ'
      case 'yandex_organic': return 'Яндекс'
      case 'google_ads':     return 'Google Ads'
      case 'google_organic': return 'Google'
      case 'vk_ads':         return 'VK Ads'
      case 'vk_organic':     return 'VK'
      case 'telegram':       return 'Telegram'
      case 'facebook':       return 'FB'
      case 'instagram':      return 'IG'
      case 'tiktok':         return 'TikTok'
      case 'youtube':        return 'YouTube'
      case 'twitter':        return 'X'
      case 'reddit':         return 'Reddit'
      case 'email':          return 'Email'
      case 'direct':         return 'Прямой'
      case 'referral':       return 'Реферал'
      default:               return '?'
    }
  }

  // Color by "vibe" — paid traffic in green (positive, expected),
  // organic yellow, social blue, direct/ref grey, unknown red.
  const trafficSourceStyle = (s: string | null): React.CSSProperties => {
    const paid = s === 'yandex_direct' || s === 'google_ads' || s === 'vk_ads'
    const organic = s === 'yandex_organic' || s === 'google_organic' || s === 'vk_organic'
    const social =
      s === 'telegram' || s === 'facebook' || s === 'instagram' ||
      s === 'tiktok' || s === 'youtube' || s === 'twitter' || s === 'reddit'
    const direct = s === 'direct' || s === 'referral' || s === 'email'
    if (paid)    return { background: 'rgba(34,197,94,0.15)',  color: '#4ade80', borderColor: 'rgba(34,197,94,0.4)' }
    if (organic) return { background: 'rgba(234,179,8,0.15)',  color: '#facc15', borderColor: 'rgba(234,179,8,0.4)' }
    if (social)  return { background: 'rgba(59,130,246,0.15)', color: '#60a5fa', borderColor: 'rgba(59,130,246,0.4)' }
    if (direct)  return { background: 'rgba(148,163,184,0.15)', color: '#94a3b8', borderColor: 'rgba(148,163,184,0.4)' }
    return { background: 'rgba(239,68,68,0.15)', color: '#f87171', borderColor: 'rgba(239,68,68,0.4)' }
  }

  const stats = useMemo(() => {
    const clicks = rows.filter((r) => r.clicked).length
    const highRisk = rows.filter((r) => r.risk_score >= 50).length
    const botLike = rows.filter((r) => r.labels.some((l) => l === 'bot' || l === 'search-bot')).length
    return { clicks, highRisk, botLike }
  }, [rows])

  return (
    <div className="space-y-4">
      {/* Top bar */}
      <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-4">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h2 className="text-xl font-bold">Логгер посетителей</h2>
            <p className="text-sm text-[#8892a0]">
              Всего записей под фильтром: <span className="text-white font-bold">{total}</span>
              {rows.length > 0 && (
                <>
                  <span className="mx-2">·</span>
                  <span>Кликнуло: {stats.clicks}</span>
                  <span className="mx-2">·</span>
                  <span className="text-orange-400">Risk ≥50: {stats.highRisk}</span>
                  <span className="mx-2">·</span>
                  <span className="text-red-400">Боты: {stats.botLike}</span>
                </>
              )}
            </p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => load(0)}
              className="flex items-center gap-1 px-3 py-1.5 bg-[#0f3460] hover:bg-[#1a4577] rounded text-sm"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Обновить
            </button>

            <button
              onClick={() => { setPurgeOpen(true); setPurgeConfirm('') }}
              className="flex items-center gap-1 px-3 py-1.5 bg-red-900/40 hover:bg-red-900/60 border border-red-800/60 text-red-200 rounded text-sm"
              title="Удалить логи"
            >
              <Trash2 size={14} />
              Очистить
            </button>

            <div className="relative">
              <button
                onClick={() => setExportMenuOpen((v) => !v)}
                className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded text-sm font-semibold"
              >
                <Download size={14} />
                Экспорт
              </button>
              {exportMenuOpen && (
                <div className="absolute right-0 mt-1 w-72 bg-[#0a0e27] border border-[#2a3f5f] rounded-lg shadow-xl z-20 overflow-hidden">
                  <button
                    onClick={() => download('csv')}
                    className="w-full text-left px-4 py-3 hover:bg-[#16213e] border-b border-[#2a3f5f] flex items-start gap-3"
                  >
                    <FileText size={18} className="mt-0.5 text-blue-400" />
                    <div>
                      <div className="font-semibold">CSV (все колонки)</div>
                      <div className="text-xs text-[#8892a0]">Для Excel / Google Sheets</div>
                    </div>
                  </button>
                  <button
                    onClick={() => download('ips', true)}
                    className="w-full text-left px-4 py-3 hover:bg-[#16213e] border-b border-[#2a3f5f] flex items-start gap-3"
                  >
                    <Ban size={18} className="mt-0.5 text-red-400" />
                    <div>
                      <div className="font-semibold">Список IP для Яндекс.Директ</div>
                      <div className="text-xs text-[#8892a0]">
                        Уникальные IP из отфильтрованных записей. Загрузи в «Параметры кампании → Запрещённые площадки и IP».
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={copyIps}
                    className="w-full text-left px-4 py-3 hover:bg-[#16213e] flex items-start gap-3"
                  >
                    {copied ? <Check size={18} className="mt-0.5 text-green-400" /> : <Copy size={18} className="mt-0.5 text-yellow-400" />}
                    <div>
                      <div className="font-semibold">Скопировать IP в буфер</div>
                      <div className="text-xs text-[#8892a0]">Вставь сразу в Директ</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3">
          <FilterInput
            icon={<Search size={14} />}
            placeholder="Поиск (UA / ISP / город / ref)"
            value={filters.search}
            onChange={(v) => setFilters((f) => ({ ...f, search: v }))}
          />
          <FilterInput
            placeholder="IP (можно 1.2.3.*)"
            value={filters.ip}
            onChange={(v) => setFilters((f) => ({ ...f, ip: v }))}
          />
          <FilterSelect
            label="Устройство"
            value={filters.device}
            options={['', 'mobile', 'tablet', 'desktop', 'bot']}
            onChange={(v) => setFilters((f) => ({ ...f, device: v }))}
          />
          <FilterSelect
            label="Лендинг"
            value={filters.landing}
            options={['', ...(facets.landings || [])]}
            onChange={(v) => setFilters((f) => ({ ...f, landing: v }))}
          />
          <FilterSelect
            label="Источник"
            value={filters.traffic_source}
            options={[
              '',
              'yandex_direct', 'yandex_organic',
              'google_ads', 'google_organic',
              'vk_ads', 'vk_organic',
              'telegram', 'facebook', 'instagram', 'tiktok', 'youtube',
              'email', 'direct', 'referral', 'unknown',
            ]}
            labelsMap={{
              '': 'любой',
              yandex_direct: 'Яндекс.Директ',
              yandex_organic: 'Яндекс (поиск)',
              google_ads: 'Google Ads',
              google_organic: 'Google (поиск)',
              vk_ads: 'VK реклама',
              vk_organic: 'VK',
              telegram: 'Telegram',
              facebook: 'Facebook',
              instagram: 'Instagram',
              tiktok: 'TikTok',
              youtube: 'YouTube',
              email: 'Email',
              direct: 'Прямой заход',
              referral: 'Реферал',
              unknown: 'Неизвестно',
            }}
            onChange={(v) => setFilters((f) => ({ ...f, traffic_source: v }))}
          />
          <FilterInput
            placeholder="Referrer host (напр. yandex.ru)"
            value={filters.referrer_host}
            onChange={(v) => setFilters((f) => ({ ...f, referrer_host: v }))}
          />
          <FilterInput
            placeholder="Площадка РСЯ (напр. auto.ru)"
            value={filters.ad_placement}
            onChange={(v) => setFilters((f) => ({ ...f, ad_placement: v }))}
          />
          <FilterSelect
            label="Тип рекламы"
            value={filters.ad_source_type}
            options={['', 'search', 'context']}
            labelsMap={{ '': 'любой', search: 'Яндекс Поиск', context: 'РСЯ (сеть)' }}
            onChange={(v) => setFilters((f) => ({ ...f, ad_source_type: v }))}
          />
          <FilterSelect
            label="UTM source"
            value={filters.utm_source}
            options={['', ...(facets.sources || [])]}
            onChange={(v) => setFilters((f) => ({ ...f, utm_source: v }))}
          />
          <FilterSelect
            label="UTM campaign"
            value={filters.utm_campaign}
            options={['', ...(facets.campaigns || [])]}
            onChange={(v) => setFilters((f) => ({ ...f, utm_campaign: v }))}
          />
          <FilterSelect
            label="Страна"
            value={filters.country}
            options={['', ...(facets.countries || [])]}
            onChange={(v) => setFilters((f) => ({ ...f, country: v }))}
          />
          <FilterSelect
            label="Клик"
            value={filters.clicked}
            options={['', 'true', 'false']}
            labelsMap={{ '': 'любой', 'true': 'был клик', 'false': 'без клика' }}
            onChange={(v) => setFilters((f) => ({ ...f, clicked: v }))}
          />
          <FilterInput
            placeholder="Min risk (0-100)"
            value={filters.min_risk}
            onChange={(v) => setFilters((f) => ({ ...f, min_risk: v.replace(/[^0-9]/g, '') }))}
          />
          <FilterInput
            type="datetime-local"
            placeholder="От"
            value={filters.from}
            onChange={(v) => setFilters((f) => ({ ...f, from: v }))}
          />
          <FilterInput
            type="datetime-local"
            placeholder="До"
            value={filters.to}
            onChange={(v) => setFilters((f) => ({ ...f, to: v }))}
          />
          <button
            onClick={() => { setFilters(EMPTY_FILTERS); setTimeout(() => load(0), 0) }}
            className="px-3 py-2 text-sm bg-[#0f3460] hover:bg-[#1a4577] rounded border border-[#2a3f5f]"
          >
            Сбросить
          </button>
        </div>

        {/* Label chips */}
        {facets.all_labels && facets.all_labels.length > 0 && (
          <div className="mt-3 pt-3 border-t border-[#2a3f5f]">
            <div className="text-xs text-[#8892a0] mb-2 flex items-center gap-1">
              <Filter size={12} />
              Метки (клик — включить/выключить, фильтр по ИЛИ):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {facets.all_labels.map((l) => {
                const active = filters.labels.includes(l)
                return (
                  <button
                    key={l}
                    onClick={() => toggleLabel(l)}
                    className={`px-2 py-1 text-xs rounded border transition ${
                      active
                        ? 'bg-[#ff6b35] text-white border-[#ff6b35]'
                        : `${LABEL_COLORS[l] || 'bg-[#0f3460] text-[#8892a0] border-[#2a3f5f]'} hover:border-[#ff6b35]`
                    }`}
                  >
                    {l}
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Apply filters button */}
        <div className="mt-3 flex justify-end">
          <button
            onClick={() => load(0)}
            className="px-4 py-1.5 bg-[#ff6b35] hover:bg-[#e05a26] rounded text-sm font-semibold"
          >
            Применить фильтры
          </button>
        </div>
      </div>

      {/* Bulk actions (shown when something is selected) */}
      {selected.size > 0 && (
        <div className="sticky top-4 z-10 bg-[#0f3460] border border-[#ff6b35] rounded-lg p-3 flex items-center justify-between flex-wrap gap-2">
          <div className="text-sm">
            Выбрано: <span className="font-bold">{selected.size}</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            <button
              onClick={() => doBulkAction('mark_blocked')}
              className="flex items-center gap-1 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded text-sm text-red-300"
            >
              <Ban size={14} /> Пометить
            </button>
            <button
              onClick={() => {
                const label = prompt('Ярлык:')
                if (label) doBulkAction('add_label', { label })
              }}
              className="flex items-center gap-1 px-3 py-1.5 bg-[#0a0e27] hover:bg-[#16213e] border border-[#2a3f5f] rounded text-sm"
            >
              <Tag size={14} /> Метка
            </button>
            <button
              onClick={() => doBulkAction('delete')}
              className="flex items-center gap-1 px-3 py-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 rounded text-sm text-red-300"
            >
              <Trash2 size={14} /> Удалить
            </button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#0a0e27] border-b border-[#2a3f5f]">
            <tr>
              <th className="px-3 py-2 text-left w-8">
                <input type="checkbox" checked={allVisible} onChange={toggleAll} />
              </th>
              <th className="px-3 py-2 text-left text-[#8892a0] whitespace-nowrap">Время</th>
              <th className="px-3 py-2 text-left text-[#8892a0]">Risk</th>
              <th className="px-3 py-2 text-left text-[#8892a0]">IP</th>
              <th className="px-3 py-2 text-left text-[#8892a0]">География</th>
              <th className="px-3 py-2 text-left text-[#8892a0]">Устройство</th>
              <th className="px-3 py-2 text-left text-[#8892a0]">Источник</th>
              <th className="px-3 py-2 text-left text-[#8892a0]">Площадка</th>
              <th className="px-3 py-2 text-left text-[#8892a0]">UTM</th>
              <th className="px-3 py-2 text-left text-[#8892a0]">Клик</th>
              <th className="px-3 py-2 text-left text-[#8892a0]">Метки</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={11} className="py-12 text-center text-[#8892a0]">
                  {loading ? 'Загрузка…' : 'Нет записей под текущим фильтром'}
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr
                key={r.id}
                className="border-b border-[#2a3f5f]/50 hover:bg-[#0a0e27]/40 cursor-pointer"
                onClick={() => setDetail(r)}
              >
                <td className="px-3 py-2" onClick={(e) => e.stopPropagation()}>
                  <input type="checkbox" checked={selected.has(r.id)} onChange={() => toggleOne(r.id)} />
                </td>
                <td className="px-3 py-2 whitespace-nowrap text-xs text-[#8892a0]">
                  {new Date(r.created_at).toLocaleString('ru-RU', {
                    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
                  })}
                </td>
                <td className="px-3 py-2">
                  <span
                    className="inline-block min-w-[2.5rem] text-center font-mono font-bold text-xs px-2 py-0.5 rounded"
                    style={{ background: `${riskColor(r.risk_score)}22`, color: riskColor(r.risk_score) }}
                  >
                    {r.risk_score}
                  </span>
                </td>
                <td className="px-3 py-2 font-mono text-xs">
                  {r.ip}
                  {r.is_datacenter && <span className="ml-1 text-[10px] text-purple-400">DC</span>}
                </td>
                <td className="px-3 py-2 text-xs text-[#8892a0]">
                  {[r.country, r.city].filter(Boolean).join(', ') || '—'}
                </td>
                <td className="px-3 py-2 text-xs">
                  <div className="capitalize">{r.device_type || '?'}</div>
                  <div className="text-[#8892a0]">{[r.browser, r.os].filter(Boolean).join(' · ')}</div>
                </td>
                <td className="px-3 py-2 text-xs">
                  {(() => {
                    // If the server didn't populate these (old rows /
                    // stale build) derive them locally so the UI still
                    // reflects reality.
                    const src = r.traffic_source || classifyTrafficSource({
                      referrer: r.original_referrer ?? r.referrer,
                      utm_source: r.original_utm_source ?? r.utm_source,
                      utm_medium: r.original_utm_medium ?? r.utm_medium,
                      yclid: r.original_yclid ?? r.yclid,
                      gclid: r.original_gclid ?? r.gclid,
                    })
                    const host =
                      r.referrer_host ||
                      extractHost(r.original_referrer ?? r.referrer) ||
                      null
                    return (
                      <>
                        <div
                          className="inline-block px-2 py-0.5 rounded border text-[10px] font-semibold uppercase tracking-wide"
                          style={trafficSourceStyle(src)}
                        >
                          {trafficSourceShort(src)}
                        </div>
                        {host && (
                          <div
                            className="text-[10px] text-[#8892a0] mt-0.5 truncate max-w-[12rem]"
                            title={r.original_referrer || host}
                          >
                            {host}
                          </div>
                        )}
                      </>
                    )
                  })()}
                </td>
                <td className="px-3 py-2 text-xs">
                  {/* Yandex.Direct {source} macro. When the landing
                      URL carried ?placement=... we know exactly which
                      RSA site served the impression — the single
                      biggest lever against click fraud. */}
                  {r.ad_placement && r.ad_placement !== 'none' ? (
                    <>
                      <div className="font-mono text-[11px] text-green-400 truncate max-w-[10rem]" title={r.ad_placement}>
                        {r.ad_placement}
                      </div>
                      {r.ad_source_type && (
                        <div className="text-[10px] text-[#8892a0]">
                          {r.ad_source_type === 'context' ? 'РСЯ' : 'Поиск'}
                          {r.ad_position_type && r.ad_position_type !== 'none' && ` · ${r.ad_position_type}`}
                        </div>
                      )}
                    </>
                  ) : r.ad_source_type === 'search' ? (
                    <span className="text-[10px] text-[#8892a0]">Яндекс Поиск</span>
                  ) : (
                    <span className="text-[#4a5568]">—</span>
                  )}
                </td>
                <td className="px-3 py-2 text-xs text-[#8892a0]">
                  {r.utm_source ? (
                    <>
                      <div>{r.utm_source}/{r.utm_medium || '—'}</div>
                      {r.utm_campaign && <div className="text-[10px]">{r.utm_campaign}</div>}
                      {r.yclid && <div className="text-[10px] text-green-400">yclid</div>}
                    </>
                  ) : (
                    <span className="text-[#4a5568]">прямой</span>
                  )}
                </td>
                <td className="px-3 py-2 text-xs">
                  {r.clicked ? (
                    <span className="text-green-400 font-bold">✓ {r.first_click_ms ? `${r.first_click_ms}ms` : ''}</span>
                  ) : (
                    <span className="text-[#4a5568]">—</span>
                  )}
                </td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-1 max-w-[220px]">
                    {r.labels.slice(0, 4).map((l) => (
                      <span
                        key={l}
                        className={`text-[10px] px-1.5 py-0.5 rounded border ${LABEL_COLORS[l] || 'bg-[#0f3460] text-[#8892a0] border-[#2a3f5f]'}`}
                      >
                        {l}
                      </span>
                    ))}
                    {r.labels.length > 4 && <span className="text-[10px] text-[#8892a0]">+{r.labels.length - 4}</span>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {total > LIMIT && (
        <div className="flex items-center justify-between text-sm">
          <div className="text-[#8892a0]">
            Показано {offset + 1} — {Math.min(offset + LIMIT, total)} из {total}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => load(Math.max(0, offset - LIMIT))}
              disabled={offset === 0 || loading}
              className="px-3 py-1.5 bg-[#0f3460] hover:bg-[#1a4577] rounded disabled:opacity-40"
            >
              ← Назад
            </button>
            <button
              onClick={() => load(offset + LIMIT)}
              disabled={offset + LIMIT >= total || loading}
              className="px-3 py-1.5 bg-[#0f3460] hover:bg-[#1a4577] rounded disabled:opacity-40"
            >
              Вперёд →
            </button>
          </div>
        </div>
      )}

      {/* Detail modal */}
      {detail && <DetailModal row={detail} onClose={() => setDetail(null)} />}

      {/* Danger-zone purge modal. Typed DELETE confirmation for the
          destructive "all" scope prevents accidental wipes. */}
      {purgeOpen && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
          onClick={() => !purgeBusy && setPurgeOpen(false)}
        >
          <div
            className="bg-[#0a0e27] border border-red-900/60 rounded-lg p-6 max-w-lg w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle className="text-red-400" size={22} />
                <h3 className="text-lg font-bold text-red-200">Очистка логов</h3>
              </div>
              <button
                onClick={() => !purgeBusy && setPurgeOpen(false)}
                className="text-[#8892a0] hover:text-white"
                aria-label="Закрыть"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-sm text-[#8892a0] mb-4">
              Действие необратимо. Выбери что именно удалить:
            </p>

            <div className="space-y-2">
              <button
                disabled={purgeBusy}
                onClick={() => runPurge('older_than', 7)}
                className="w-full text-left px-4 py-3 bg-[#16213e] hover:bg-[#1a2a4a] border border-[#2a3f5f] rounded disabled:opacity-50 flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold">Удалить старше 7 дней</div>
                  <div className="text-xs text-[#8892a0]">Рекомендуется для ротации</div>
                </div>
                <Trash2 size={16} className="text-[#8892a0]" />
              </button>

              <button
                disabled={purgeBusy}
                onClick={() => runPurge('older_than', 30)}
                className="w-full text-left px-4 py-3 bg-[#16213e] hover:bg-[#1a2a4a] border border-[#2a3f5f] rounded disabled:opacity-50 flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold">Удалить старше 30 дней</div>
                  <div className="text-xs text-[#8892a0]">Долгая история не нужна для анти-склика</div>
                </div>
                <Trash2 size={16} className="text-[#8892a0]" />
              </button>

              <button
                disabled={purgeBusy}
                onClick={() => runPurge('not_clicked')}
                className="w-full text-left px-4 py-3 bg-[#16213e] hover:bg-[#1a2a4a] border border-[#2a3f5f] rounded disabled:opacity-50 flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold">Удалить без клика</div>
                  <div className="text-xs text-[#8892a0]">Оставить только реальные конверсии</div>
                </div>
                <Trash2 size={16} className="text-[#8892a0]" />
              </button>

              <button
                disabled={purgeBusy}
                onClick={() => runPurge('blocked')}
                className="w-full text-left px-4 py-3 bg-[#16213e] hover:bg-[#1a2a4a] border border-[#2a3f5f] rounded disabled:opacity-50 flex items-center justify-between"
              >
                <div>
                  <div className="font-semibold">Удалить отмеченные «Блок»</div>
                  <div className="text-xs text-[#8892a0]">После экспорта IP в Директ</div>
                </div>
                <Trash2 size={16} className="text-[#8892a0]" />
              </button>

              <div className="mt-4 pt-4 border-t border-red-900/40">
                <div className="text-xs uppercase tracking-wide text-red-400 font-bold mb-2">
                  Полная очистка
                </div>
                <p className="text-xs text-[#8892a0] mb-2">
                  Удалит <span className="text-red-300 font-semibold">ВСЕ</span> записи из таблицы. Для подтверждения введи <span className="font-mono text-red-300">DELETE</span>:
                </p>
                <input
                  type="text"
                  value={purgeConfirm}
                  onChange={(e) => setPurgeConfirm(e.target.value)}
                  placeholder="DELETE"
                  className="w-full bg-[#0f1428] border border-red-900/40 rounded px-3 py-2 text-sm mb-2 font-mono"
                  disabled={purgeBusy}
                />
                <button
                  disabled={purgeBusy || purgeConfirm !== 'DELETE'}
                  onClick={() => runPurge('all')}
                  className="w-full px-4 py-2.5 bg-red-700 hover:bg-red-600 disabled:bg-red-950 disabled:text-red-700 disabled:cursor-not-allowed rounded text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <AlertTriangle size={14} />
                  Удалить ВСЕ логи
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function FilterInput({
  placeholder, value, onChange, type = 'text', icon,
}: {
  placeholder?: string
  value: string
  onChange: (v: string) => void
  type?: string
  icon?: React.ReactNode
}) {
  return (
    <div className="relative">
      {icon && (
        <div className="absolute left-2 top-1/2 -translate-y-1/2 text-[#8892a0] pointer-events-none">
          {icon}
        </div>
      )}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-3 py-2 text-sm bg-[#0f3460] border border-[#2a3f5f] rounded text-white placeholder-[#4a5568] focus:outline-none focus:border-[#ff6b35] ${icon ? 'pl-7' : ''}`}
      />
    </div>
  )
}

function FilterSelect({
  label, value, options, onChange, labelsMap,
}: {
  label: string
  value: string
  options: string[]
  onChange: (v: string) => void
  labelsMap?: Record<string, string>
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 text-sm bg-[#0f3460] border border-[#2a3f5f] rounded text-white focus:outline-none focus:border-[#ff6b35]"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o === '' ? `— ${label.toLowerCase()} —` : labelsMap?.[o] || o}
        </option>
      ))}
    </select>
  )
}

function DetailModal({ row, onClose }: { row: LogRow; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-30 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#0a0e27] border border-[#2a3f5f] rounded-lg max-w-3xl w-full max-h-[85vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-[#0a0e27] px-5 py-4 border-b border-[#2a3f5f] flex items-center justify-between">
          <div>
            <div className="text-sm text-[#8892a0]">Детали визита</div>
            <div className="font-mono font-bold">{row.ip}</div>
          </div>
          <button onClick={onClose} className="text-[#8892a0] hover:text-white">✕</button>
        </div>
        <div className="p-5 space-y-4 text-sm">
          <Section title="Источник (первый заход в сессии)">
            <Kv k="Классификация" v={trafficSourceHumanLabel(row.traffic_source)} />
            <Kv k="Referrer host" v={row.referrer_host || '—'} mono />
            <Kv k="Первый URL" v={row.original_page_url || row.page_url || '—'} />
            <Kv k="Первый referrer" v={row.original_referrer || row.referrer || '—'} />
            <Kv
              k="Первый UTM (source/medium)"
              v={[row.original_utm_source, row.original_utm_medium].filter(Boolean).join(' / ') || '—'}
            />
            <Kv
              k="Первый UTM (campaign/content)"
              v={[row.original_utm_campaign, row.original_utm_content].filter(Boolean).join(' / ') || '—'}
            />
            <Kv k="Первый yclid" v={row.original_yclid || '—'} mono />
            <Kv k="Первый gclid" v={row.original_gclid || '—'} mono />
          </Section>

          {/* Yandex.Direct dynamic macros. Rendered only when we
              actually received them — otherwise this is noise on
              organic/direct traffic. */}
          {(row.ad_placement || row.ad_source_type || row.ad_campaign_name) && (
            <Section title="Яндекс.Директ (макросы {source}, {position_type}, ...)">
              <Kv
                k="Площадка (где показана реклама)"
                v={row.ad_placement && row.ad_placement !== 'none'
                  ? row.ad_placement
                  : row.ad_source_type === 'search'
                    ? 'Поиск Яндекса'
                    : '—'}
                mono
              />
              <Kv
                k="Тип площадки"
                v={
                  row.ad_source_type === 'context' ? 'РСЯ (контекстная сеть)' :
                  row.ad_source_type === 'search'  ? 'Поиск Яндекса' :
                  '—'
                }
              />
              <Kv
                k="Тип блока"
                v={
                  row.ad_position_type === 'premium'        ? 'Премиум-показы' :
                  row.ad_position_type === 'dynamic_places' ? 'Динамические места' :
                  row.ad_position_type === 'other'          ? 'Справа / внизу' :
                  row.ad_position_type === 'none'           ? 'РСЯ / внешняя сеть' :
                  row.ad_position_type || '—'
                }
              />
              <Kv k="Тип устройства (от Яндекса)" v={row.ad_device_type || '—'} />
              <Kv k="Регион показа" v={row.ad_region_name || '—'} />
              <Kv k="Кампания (лат.)" v={row.ad_campaign_name || '—'} mono />
              <Kv k="ID объявления" v={row.ad_ad_id || '—'} mono />
              <Kv k="Ключевая фраза" v={row.ad_keyword || '—'} />
            </Section>
          )}

          <Section title="Текущая страница">
            <Kv k="URL" v={row.page_url} />
            <Kv k="Referrer" v={row.referrer || '—'} />
            <Kv k="UTM source / medium" v={[row.utm_source, row.utm_medium].filter(Boolean).join(' / ') || '—'} />
            <Kv k="UTM campaign / content" v={[row.utm_campaign, row.utm_content].filter(Boolean).join(' / ') || '—'} />
            <Kv k="yclid" v={row.yclid || '—'} />
            <Kv k="gclid" v={row.gclid || '—'} />
            <Kv k="Лендинг" v={row.landing_type || '—'} />
          </Section>
          <Section title="Устройство">
            <Kv k="User-Agent" v={row.user_agent || '—'} mono />
            <Kv k="Тип" v={row.device_type || '—'} />
            <Kv k="Браузер / ОС" v={[row.browser, row.os].filter(Boolean).join(' · ')} />
            <Kv k="Экран" v={row.screen_width && row.screen_height ? `${row.screen_width}×${row.screen_height}` : '—'} />
            <Kv k="Язык / TZ" v={[row.language, row.timezone].filter(Boolean).join(' · ')} />
            <Kv k="Touch" v={row.touch_support === null ? '—' : row.touch_support ? 'да' : 'нет'} />
          </Section>
          <Section title="Сеть">
            <Kv k="IP chain" v={row.ip_chain || '—'} mono />
            <Kv k="ISP / ASN" v={[row.isp, row.asn].filter(Boolean).join(' · ') || '—'} />
            <Kv k="Дата-центр?" v={row.is_datacenter === null ? '—' : row.is_datacenter ? 'да' : 'нет'} />
            <Kv k="Геолокация" v={[row.country, row.region, row.city].filter(Boolean).join(', ') || '—'} />
          </Section>
          <Section title="Поведение">
            <Kv k="Был клик" v={row.clicked ? `✓ через ${row.first_click_ms ?? '?'}мс` : 'нет'} />
            <Kv k="Время на странице" v={row.time_on_page_ms ? `${Math.round(row.time_on_page_ms / 1000)}с` : '—'} />
            <Kv k="Движений мыши" v={String(row.mouse_moves ?? 0)} />
            <Kv k="Глубина скролла" v={row.scroll_depth !== null ? `${row.scroll_depth}%` : '—'} />
          </Section>
          <Section title="Классификация">
            <Kv k="Risk score" v={String(row.risk_score)} />
            <div className="flex flex-wrap gap-1.5 mt-1">
              {row.labels.length === 0 && <span className="text-[#8892a0]">без меток</span>}
              {row.labels.map((l) => (
                <span key={l} className={`text-xs px-2 py-0.5 rounded border ${LABEL_COLORS[l] || 'bg-[#0f3460] text-[#8892a0] border-[#2a3f5f]'}`}>
                  {l}
                </span>
              ))}
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-[#ff6b35] font-bold mb-2">{title}</div>
      <div className="space-y-1">{children}</div>
    </div>
  )
}

function Kv({ k, v, mono }: { k: string; v: string | null | undefined; mono?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2 text-sm">
      <div className="text-[#8892a0] min-w-[160px]">{k}:</div>
      <div className={`flex-1 break-all ${mono ? 'font-mono text-xs' : ''}`}>{v || '—'}</div>
    </div>
  )
}

// Human-readable label for traffic_source — used in the detail modal
// where we have room for the full name unlike the compact pill.
function trafficSourceHumanLabel(s: string | null | undefined): string {
  switch (s) {
    case 'yandex_direct':  return 'Яндекс.Директ (платная реклама)'
    case 'yandex_organic': return 'Яндекс — поиск / карты / сервисы'
    case 'google_ads':     return 'Google Ads (платная реклама)'
    case 'google_organic': return 'Google — органический поиск'
    case 'vk_ads':         return 'VK — рекламный кабинет'
    case 'vk_organic':     return 'VK — пост или переход из ленты'
    case 'telegram':       return 'Telegram'
    case 'facebook':       return 'Facebook'
    case 'instagram':      return 'Instagram'
    case 'tiktok':         return 'TikTok'
    case 'youtube':        return 'YouTube'
    case 'twitter':        return 'X / Twitter'
    case 'reddit':         return 'Reddit'
    case 'email':          return 'Email-рассылка'
    case 'direct':         return 'Прямой заход (URL вбит вручную)'
    case 'referral':       return 'Переход с другого сайта'
    case 'unknown':
    default:               return 'Неопознанный источник'
  }
}
