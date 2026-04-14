'use client'

import { useEffect, useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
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

  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    loadAnalytics()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange, supabase])

  const resetAnalytics = async () => {
    if (!confirmReset) {
      setConfirmReset(true)
      setTimeout(() => setConfirmReset(false), 3000)
      return
    }
    setResetting(true)
    try {
      const res = await fetch('/api/analytics/reset', { method: 'POST' })
      if (res.ok) {
        setData([])
        setConfirmReset(false)
      }
    } catch {
      // silent
    } finally {
      setResetting(false)
    }
  }

  const loadAnalytics = async () => {
    setLoading(true)
    try {
      let query = supabase
        .from('analytics')
        .select('id, visitor_id, event_type, utm_source, utm_medium, utm_campaign, utm_content, device_type, browser, os, country, city, referrer, page_url, session_id, landing_type, created_at')
        .order('created_at', { ascending: false })

      const now = new Date()
      if (dateRange === '24h') {
        query = query.gte('created_at', new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString())
      } else if (dateRange === '7d') {
        query = query.gte('created_at', new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString())
      } else if (dateRange === '30d') {
        query = query.gte('created_at', new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString())
      }

      const { data: records, error } = await query.limit(5000)

      if (error) throw error
      setData(records || [])
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }

  // Computed stats
  const stats = useMemo(() => {
    const visits = data.filter(d => d.event_type === 'visit').length
    const clicks = data.filter(d => d.event_type === 'click').length
    const conversion = visits > 0 ? ((clicks / visits) * 100).toFixed(1) : '0'
    const uniqueVisitors = new Set(data.map(d => d.visitor_id)).size

    // Active in last 5 minutes
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()
    const activeNow = new Set(
      data.filter(d => d.created_at >= fiveMinAgo).map(d => d.visitor_id)
    ).size

    return { visits, clicks, conversion, uniqueVisitors, activeNow }
  }, [data])

  // Device stats
  const deviceStats = useMemo(() => {
    const counts = { mobile: 0, tablet: 0, desktop: 0 }
    const visits = data.filter(d => d.event_type === 'visit')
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
  }, [data])

  // Browser stats
  const browserStats = useMemo(() => {
    const counts: Record<string, number> = {}
    data.filter(d => d.event_type === 'visit').forEach(d => {
      const browser = d.browser || 'Unknown'
      counts[browser] = (counts[browser] || 0) + 1
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
  }, [data])

  // UTM source stats
  const utmStats = useMemo(() => {
    const counts: Record<string, number> = {}
    data.filter(d => d.event_type === 'visit' && d.utm_source).forEach(d => {
      counts[d.utm_source!] = (counts[d.utm_source!] || 0) + 1
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
  }, [data])

  // Country stats
  const countryStats = useMemo(() => {
    const counts: Record<string, number> = {}
    data.filter(d => d.event_type === 'visit' && d.country).forEach(d => {
      counts[d.country!] = (counts[d.country!] || 0) + 1
    })
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
  }, [data])

  // Landing type stats
  const landingStats = useMemo(() => {
    const promo = { visits: 0, clicks: 0 }
    const knife = { visits: 0, clicks: 0 }
    
    data.forEach(d => {
      if (d.landing_type === 'promo') {
        if (d.event_type === 'visit') promo.visits++
        if (d.event_type === 'click') promo.clicks++
      } else if (d.landing_type === 'knife') {
        if (d.event_type === 'visit') knife.visits++
        if (d.event_type === 'click') knife.clicks++
      }
    })

    return {
      promo: { ...promo, conversion: promo.visits > 0 ? ((promo.clicks / promo.visits) * 100).toFixed(1) : '0' },
      knife: { ...knife, conversion: knife.visits > 0 ? ((knife.clicks / knife.visits) * 100).toFixed(1) : '0' },
    }
  }, [data])

  // Daily stats for chart
  const dailyStats = useMemo(() => {
    const days: Record<string, { visits: number; clicks: number; ts: number }> = {}

    data.forEach(d => {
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
  }, [data])

  const maxDaily = useMemo(() => {
    return Math.max(...dailyStats.map(d => Math.max(d.visits, d.clicks)), 1)
  }, [dailyStats])

  return (
    <div className="space-y-6">
      {/* Header with date range selector */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h2 className="text-xl font-bold text-white">Детальная аналитика</h2>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#0f3460] rounded-lg p-4">
            <h4 className="font-semibold text-white mb-2">Promo (белый)</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#8892a0]">Визиты</span>
                <span className="text-white">{landingStats.promo.visits}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8892a0]">Клики</span>
                <span className="text-white">{landingStats.promo.clicks}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8892a0]">Конверсия</span>
                <span className="text-[#ff6b35] font-bold">{landingStats.promo.conversion}%</span>
              </div>
            </div>
          </div>
          <div className="bg-[#0f3460] rounded-lg p-4">
            <h4 className="font-semibold text-white mb-2">Knife (темный)</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#8892a0]">Визиты</span>
                <span className="text-white">{landingStats.knife.visits}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8892a0]">Клики</span>
                <span className="text-white">{landingStats.knife.clicks}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8892a0]">Конверсия</span>
                <span className="text-[#ff6b35] font-bold">{landingStats.knife.conversion}%</span>
              </div>
            </div>
          </div>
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
              <p className="text-[#8892a0] text-sm">Нет данных</p>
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
