'use client'

import { useEffect, useState, useMemo } from 'react'
import {
  BarChart3,
  TrendingUp,
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  MousePointer,
  Eye,
  Calendar,
  RefreshCw,
  Trash2,
} from 'lucide-react'

interface AnalyticsRecord {
  id: string
  visitor_id: string
  event_type: 'visit' | 'click'
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  utm_content: string | null
  device_type: 'mobile' | 'tablet' | 'desktop' | null
  browser: string | null
  os: string | null
  country: string | null
  city: string | null
  referrer: string | null
  page_url: string | null
  session_id: string | null
  landing_type: string | null
  created_at: string
}

type DateRange = '24h' | '7d' | '30d' | 'all'

export default function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState<DateRange>('7d')
  const [resetting, setResetting] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  // Видимое сообщение об ошибке/успехе сброса. Раньше ошибки уходили
  // только в console.error, и пользователь не понимал что reset не
  // выполнился — выглядело как «удалил, но данные на месте».
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  useEffect(() => {
    loadAnalytics()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange])

  // Авто-скрываем сообщение
  useEffect(() => {
    if (!statusMsg) return
    const t = setTimeout(() => setStatusMsg(null), 5000)
    return () => clearTimeout(t)
  }, [statusMsg])

  const resetAnalytics = async () => {
    if (!confirmReset) {
      setConfirmReset(true)
      setTimeout(() => setConfirmReset(false), 3000)
      return
    }
    setResetting(true)
    setStatusMsg(null)
    try {
      const res = await fetch('/api/analytics/reset', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
      })
      const body = await res.json().catch(() => ({}))
      if (res.ok) {
        setConfirmReset(false)
        setStatusMsg({ type: 'ok', text: 'Аналитика очищена. Перезагружаю данные…' })
        // ВАЖНО: после TRUNCATE нужно реально пере-запросить данные с
        // сервера, а не просто setData([]) — иначе при «обновлении»
        // данные могут вернуться (например, счётчик ткнул новый visit
        // во время сброса).
        await loadAnalytics()
      } else if (res.status === 401) {
        setStatusMsg({
          type: 'err',
          text: 'Сессия истекла. Перезайди в админку и попробуй снова.',
        })
      } else {
        setStatusMsg({
          type: 'err',
          text: `Ошибка сброса: ${body?.error || res.status}`,
        })
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'неизвестная ошибка'
      setStatusMsg({ type: 'err', text: `Не удалось связаться с сервером: ${msg}` })
    } finally {
      setResetting(false)
    }
  }

  const loadAnalytics = async () => {
    setLoading(true)
    try {
      const res = await fetch(
        `/api/analytics/list?range=${dateRange}&_t=${Date.now()}`,
        {
          credentials: 'same-origin',
          cache: 'no-store',
        }
      )
      if (!res.ok) {
        if (res.status === 401) {
          setStatusMsg({ type: 'err', text: 'Не авторизован. Перезайди в админку.' })
        }
        setData([])
        return
      }
      const records = await res.json()
      setData(Array.isArray(records) ? records : [])
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'неизвестная ошибка'
      setStatusMsg({ type: 'err', text: `Не удалось загрузить данные: ${msg}` })
      setData([])
    } finally {
      setLoading(false)
    }
  }

  // Данные без /sub и /brawl — используются для всех общих счётчиков,
  // графиков и разбивок. Карточки /sub и /brawl считаются отдельно
  // из полного массива data и в эти цифры не попадают.
  const dataExSub = useMemo(
    () => data.filter(d => d.landing_type !== 'sub' && d.landing_type !== 'brawl'),
    [data]
  )

  // Computed stats (без /sub)
  const stats = useMemo(() => {
    const visits = dataExSub.filter(d => d.event_type === 'visit').length
    const clicks = dataExSub.filter(d => d.event_type === 'click').length
    const conversion = visits > 0 ? ((clicks / visits) * 100).toFixed(1) : '0'
    const uniqueVisitors = new Set(dataExSub.map(d => d.visitor_id)).size

    // Active in last 5 minutes
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()
    const activeNow = new Set(
      dataExSub.filter(d => d.created_at >= fiveMinAgo).map(d => d.visitor_id)
    ).size

    return { visits, clicks, conversion, uniqueVisitors, activeNow }
  }, [dataExSub])

  // Device stats (без /sub)
  const deviceStats = useMemo(() => {
    const counts = { mobile: 0, tablet: 0, desktop: 0 }
    const visits = dataExSub.filter(d => d.event_type === 'visit')
    visits.forEach(d => {
      if (d.device_type && counts[d.device_type] !== undefined) {
        counts[d.device_type]++
      }
    })
    const total = visits.length || 1
    return {
      mobile: { count: counts.mobile, percent: ((counts.mobile / total) * 100).toFixed(0) },
      tablet: { count: counts.tablet, percent: ((counts.tablet / total) * 100).toFixed(0) },
      desktop: { count: counts.desktop, percent: ((counts.desktop / total) * 100).toFixed(0) },
    }
  }, [dataExSub])

  // Browser stats (без /sub)
  const browserStats = useMemo(() => {
    const counts: Record<string, number> = {}
    dataExSub.filter(d => d.event_type === 'visit').forEach(d => {
      const browser = d.browser || 'Unknown'
      counts[browser] = (counts[browser] || 0) + 1
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
  }, [dataExSub])

  // UTM source stats (без /sub)
  const utmStats = useMemo(() => {
    const counts: Record<string, number> = {}
    dataExSub.filter(d => d.event_type === 'visit' && d.utm_source).forEach(d => {
      counts[d.utm_source!] = (counts[d.utm_source!] || 0) + 1
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
  }, [dataExSub])

  // Country stats (без /sub)
  const countryStats = useMemo(() => {
    const counts: Record<string, number> = {}
    dataExSub.filter(d => d.event_type === 'visit' && d.country).forEach(d => {
      counts[d.country!] = (counts[d.country!] || 0) + 1
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
  }, [dataExSub])

  // Landing type stats — all known landings
  const landingStats = useMemo(() => {
    const init = () => ({ visits: 0, clicks: 0 })
    const stats: Record<string, { visits: number; clicks: number }> = {
      knife: init(),
      knife2: init(),
      hrc: init(),
      sub: init(),
      brawl: init(),
      'brawl-pass': init(),
    }
    data.forEach(d => {
      const key = d.landing_type
      if (!key || !(key in stats)) return
      if (d.event_type === 'visit') stats[key].visits++
      if (d.event_type === 'click') stats[key].clicks++
    })
    const withConversion = Object.fromEntries(
      Object.entries(stats).map(([k, v]) => [
        k,
        { ...v, conversion: v.visits > 0 ? ((v.clicks / v.visits) * 100).toFixed(1) : '0' },
      ])
    ) as Record<string, { visits: number; clicks: number; conversion: string }>
    return withConversion
  }, [data])

  // Labels for landing cards.
  // /sub и /brawl помечены отдельно — их данные не входят в общие счётчики вверху.
  const landingLabels: Record<string, string> = {
    knife: 'Премиум нож',
    knife2: 'Премиум нож 2 (клон)',
    hrc: 'HRC (Standoff 2)',
    sub: 'Страница заданий /sub (не в общем счётчике)',
    brawl: 'Brawl Pass Plus /brawl (не в общем счётчике)',
    'brawl-pass': 'Лендинг Brawl Pass /brawl-pass (не в общем счётчике)',
  }

  // Daily stats for chart (без /sub)
  const dailyStats = useMemo(() => {
    const days: Record<string, { visits: number; clicks: number; ts: number }> = {}

    dataExSub.forEach(d => {
      const dateObj = new Date(d.created_at)
      // Use YYYY-MM-DD as key so sorting works correctly
      const key = dateObj.toISOString().slice(0, 10)
      if (!days[key]) days[key] = { visits: 0, clicks: 0, ts: dateObj.getTime() }
      if (d.event_type === 'visit') days[key].visits++
      if (d.event_type === 'click') days[key].clicks++
    })

    return Object.entries(days)
      // Sort oldest → newest (chronological: left = past, right = today)
      .sort((a, b) => a[1].ts - b[1].ts)
      .slice(-7)
      .map(([key, d]) => ({
        date: new Date(key).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }),
        visits: d.visits,
        clicks: d.clicks,
      }))
  }, [dataExSub])

  const maxDaily = useMemo(() => {
    return Math.max(...dailyStats.map(d => Math.max(d.visits, d.clicks)), 1)
  }, [dailyStats])

  return (
    <div className="space-y-6">
      {/* Status / error banner — visible feedback for reset/load operations */}
      {statusMsg && (
        <div
          className={`rounded-lg px-4 py-3 text-sm border ${
            statusMsg.type === 'ok'
              ? 'bg-green-500/10 border-green-500/40 text-green-300'
              : 'bg-red-500/10 border-red-500/40 text-red-300'
          }`}
        >
          {statusMsg.text}
        </div>
      )}

      {/* Header with date range selector */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl font-bold text-white">Детальн��я аналитика</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex bg-[#0f3460] rounded-lg p-1">
            {(['24h', '7d', '30d', 'all'] as DateRange[]).map((range) => (
              <button
                key={range}
                onClick={() => setDateRange(range)}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                  dateRange === range
                    ? 'bg-[#ff6b35] text-white'
                    : 'text-[#8892a0] hover:text-white'
                }`}
              >
                {range === '24h' ? '24ч' : range === '7d' ? '7 дней' : range === '30d' ? '30 дней' : 'Все'}
              </button>
            ))}
          </div>
          <button
            onClick={loadAnalytics}
            disabled={loading}
            className="p-2 bg-[#0f3460] rounded-lg text-[#8892a0] hover:text-white transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={resetAnalytics}
            disabled={resetting}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              confirmReset
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-[#0f3460] text-[#8892a0] hover:text-red-400 hover:border-red-400 border border-transparent'
            }`}
          >
            <Trash2 className="w-4 h-4" />
            {confirmReset ? 'Нажми ещё раз!' : 'Сбросить'}
          </button>
        </div>
      </div>

      {/* Main stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-4">
          <div className="flex items-center gap-2 text-[#8892a0] mb-2">
            <Eye className="w-4 h-4" />
            <span className="text-sm">Визиты</span>
          </div>
          <div className="text-2xl font-bold text-white">{stats.visits.toLocaleString()}</div>
        </div>
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-4">
          <div className="flex items-center gap-2 text-[#8892a0] mb-2">
            <MousePointer className="w-4 h-4" />
            <span className="text-sm">Клики</span>
          </div>
          <div className="text-2xl font-bold text-white">{stats.clicks.toLocaleString()}</div>
        </div>
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-4">
          <div className="flex items-center gap-2 text-[#8892a0] mb-2">
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm">Конверсия</span>
          </div>
          <div className="text-2xl font-bold text-[#ff6b35]">{stats.conversion}%</div>
        </div>
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-4">
          <div className="flex items-center gap-2 text-[#8892a0] mb-2">
            <BarChart3 className="w-4 h-4" />
            <span className="text-sm">Уникальные</span>
          </div>
          <div className="text-2xl font-bold text-white">{stats.uniqueVisitors.toLocaleString()}</div>
        </div>
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm text-[#8892a0]">Онлайн (5 мин)</span>
          </div>
          <div className="text-2xl font-bold text-green-400">{stats.activeNow}</div>
        </div>
      </div>

      {/* Daily chart — vertical bars, oldest left → newest right */}
      <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-[#ff6b35]" />
          Статистика по дням
        </h3>
        {dailyStats.length === 0 ? (
          <p className="text-[#8892a0] text-sm text-center py-8">Нет данных за выбранный период</p>
        ) : (
          <div className="flex items-end gap-2 h-40">
            {dailyStats.map((d) => (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                {/* Bars */}
                <div className="w-full flex items-end gap-0.5 h-32">
                  <div
                    className="flex-1 bg-blue-500 rounded-t transition-all"
                    style={{ height: `${Math.max((d.visits / maxDaily) * 100, d.visits > 0 ? 4 : 0)}%` }}
                    title={`Визиты: ${d.visits}`}
                  />
                  <div
                    className="flex-1 bg-[#ff6b35] rounded-t transition-all"
                    style={{ height: `${Math.max((d.clicks / maxDaily) * 100, d.clicks > 0 ? 4 : 0)}%` }}
                    title={`Клики: ${d.clicks}`}
                  />
                </div>
                {/* Date label */}
                <span className="text-[10px] text-[#8892a0] whitespace-nowrap">{d.date}</span>
              </div>
            ))}
          </div>
        )}
        <div className="flex gap-4 mt-3 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded" />
            <span className="text-[#8892a0]">Визиты</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-[#ff6b35] rounded" />
            <span className="text-[#8892a0]">Клики</span>
          </div>
        </div>
      </div>

        {/* Landing comparison */}
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Сравнение лендингов</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(landingLabels).map(([key, label]) => {
              const s = landingStats[key]
              return (
                <div key={key} className="bg-[#0f3460] rounded-lg p-4">
                  <h4 className="font-semibold text-white mb-2">{label}</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#8892a0]">Визиты</span>
                      <span className="text-white">{s.visits}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8892a0]">Клики</span>
                      <span className="text-white">{s.clicks}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8892a0]">Конверсия</span>
                      <span className="text-[#ff6b35] font-bold">{s.conversion}%</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

      {/* Device, Browser, UTM, Country stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Devices */}
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-4">
          <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <Monitor className="w-4 h-4" />
            Устройства
          </h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-[#8892a0]">
                <Smartphone className="w-3 h-3" /> Mobile
              </span>
              <span className="text-white">{deviceStats.mobile.percent}%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-[#8892a0]">
                <Monitor className="w-3 h-3" /> Desktop
              </span>
              <span className="text-white">{deviceStats.desktop.percent}%</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-[#8892a0]">
                <Tablet className="w-3 h-3" /> Tablet
              </span>
              <span className="text-white">{deviceStats.tablet.percent}%</span>
            </div>
          </div>
        </div>

        {/* Browsers */}
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-4">
          <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Браузеры
          </h4>
          <div className="space-y-2">
            {browserStats.length === 0 ? (
              <p className="text-[#8892a0] text-sm">Нет д��нных</p>
            ) : (
              browserStats.map(([browser, count]) => (
                <div key={browser} className="flex items-center justify-between text-sm">
                  <span className="text-[#8892a0]">{browser}</span>
                  <span className="text-white">{count}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* UTM Sources */}
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-4">
          <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            UTM источники
          </h4>
          <div className="space-y-2">
            {utmStats.length === 0 ? (
              <p className="text-[#8892a0] text-sm">Нет данных</p>
            ) : (
              utmStats.map(([source, count]) => (
                <div key={source} className="flex items-center justify-between text-sm">
                  <span className="text-[#8892a0] truncate max-w-[80px]">{source}</span>
                  <span className="text-white">{count}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Countries */}
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-4">
          <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Страны
          </h4>
          <div className="space-y-2">
            {countryStats.length === 0 ? (
              <p className="text-[#8892a0] text-sm">Нет данных</p>
            ) : (
              countryStats.map(([country, count]) => (
                <div key={country} className="flex items-center justify-between text-sm">
                  <span className="text-[#8892a0]">{country}</span>
                  <span className="text-white">{count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
