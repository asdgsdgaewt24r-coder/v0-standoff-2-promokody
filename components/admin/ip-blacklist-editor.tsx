'use client'

import { useEffect, useState } from 'react'
import { Shield, Trash2, Plus, AlertTriangle, RefreshCw, Ban, Activity, CheckCircle2, XCircle } from 'lucide-react'

interface BlacklistEntry {
  id: string
  ip_address: string
  reason: string | null
  created_at: string
}

interface RecentIp {
  ip_address: string
  visits: number
  last_seen: string
  country: string | null
  city: string | null
  browser: string | null
  landing_type: string | null
}

function StatusChip({ on, label }: { on: boolean; label: string }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold"
      style={{
        backgroundColor: on ? 'rgba(34,197,94,0.15)' : 'rgba(148,163,184,0.15)',
        color: on ? '#22c55e' : '#94a3b8',
        border: `1px solid ${on ? 'rgba(34,197,94,0.4)' : 'rgba(148,163,184,0.3)'}`,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: on ? '#22c55e' : '#94a3b8' }}
      />
      {label}: {on ? 'вкл' : 'выкл'}
    </span>
  )
}

interface Diagnostic {
  your_ip: string | null
  in_blacklist: boolean
  datacenter_match: { provider: string; cidr: string } | null
  is_desktop: boolean
  toggles: {
    protection_master_enabled: boolean
    ip_blacklist_enabled: boolean
    datacenter_protection_enabled: boolean
    desktop_blocking_enabled: boolean
  }
  raw_headers: Record<string, string | null>
  would_show_landl: boolean
}

export default function IpBlacklistEditor() {
  const [list, setList] = useState<BlacklistEntry[]>([])
  const [recent, setRecent] = useState<RecentIp[]>([])
  const [diag, setDiag] = useState<Diagnostic | null>(null)
  const [newIp, setNewIp] = useState('')
  const [newReason, setNewReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [addError, setAddError] = useState('')

  const loadAll = async () => {
    setLoading(true)
    try {
      // Use raw Response objects so we can detect 401 (expired session) and
      // show the admin a proper message instead of silently empty tables.
      const [blRes, recentRes, diagRes] = await Promise.all([
        fetch('/api/admin/blacklist'),
        fetch('/api/admin/blacklist/recent'),
        fetch('/api/admin/blacklist/diagnostic'),
      ])
      if (blRes.status === 401 || diagRes.status === 401) {
        setAddError('Сессия истекла — войди заново.')
        return
      }
      const [blJson, recentJson, diagJson] = await Promise.all([
        blRes.json().catch(() => null),
        recentRes.json().catch(() => null),
        diagRes.json().catch(() => null),
      ])
      if (Array.isArray(blJson)) setList(blJson)
      if (Array.isArray(recentJson)) setRecent(recentJson)
      if (diagJson && !diagJson.error) setDiag(diagJson)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const addIp = async (ip: string, reason: string) => {
    setAddError('')
    const res = await fetch('/api/admin/blacklist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip_address: ip, reason: reason || null }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      setAddError(err.error || 'Ошибка добавления')
      return
    }
    await loadAll()
  }

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newIp.trim()) return
    await addIp(newIp.trim(), newReason.trim())
    setNewIp('')
    setNewReason('')
  }

  const banFromRecent = async (ip: string) => {
    await addIp(ip, 'Забанен из списка последних посетителей')
  }

  const remove = async (id: string) => {
    if (!confirm('Разблокировать этот IP?')) return
    const res = await fetch(`/api/admin/blacklist/${id}`, { method: 'DELETE' })
    if (res.ok) await loadAll()
  }

  const fmtDate = (iso: string) => {
    const d = new Date(iso)
    return d.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
        <div className="flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(255,107,53,0.15)' }}
          >
            <Shield className="w-6 h-6" style={{ color: '#ff6b35' }} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Защита от конкурентов</h2>
            <p className="text-[#8892a0] text-sm mt-1">
              IP-адреса из этого списка увидят лендинг <span className="text-white font-semibold">Landl</span>{' '}
              вместо основного лендинга на главной странице. Работает только на{' '}
              <span className="font-mono text-[#ff6b35]">/</span> — прямые ссылки{' '}
              <span className="font-mono">/knife111</span>, <span className="font-mono">/sub</span> и т.д. не затрагиваются.
            </p>
          </div>
        </div>
      </div>

      {/* Live diagnostic — shows what the server sees for the current request */}
      {diag && (
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
              <Activity className="w-5 h-5" style={{ color: '#22c55e' }} />
              Диагностика
            </h3>
            <button
              onClick={loadAll}
              disabled={loading}
              className="text-[#8892a0] hover:text-white transition-colors text-sm flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Обновить
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-3 rounded-lg bg-[#0f3460]/40 border border-[#2a3f5f]">
              <div className="text-xs text-[#8892a0] uppercase tracking-wide mb-1">Твой текущий IP</div>
              <div className="font-mono text-white text-base">
                {diag.your_ip || <span className="text-red-400">не определён</span>}
              </div>
              {!diag.your_ip && (
                <div className="text-xs text-red-400 mt-1">
                  Проблема в Nginx: нужно добавить <span className="font-mono">real_ip_header X-Forwarded-For</span>
                </div>
              )}
            </div>

            <div className="p-3 rounded-lg bg-[#0f3460]/40 border border-[#2a3f5f]">
              <div className="text-xs text-[#8892a0] uppercase tracking-wide mb-1">Что увидит твой IP сейчас</div>
              {diag.would_show_landl ? (
                <div className="flex items-center gap-2 text-[#22c55e]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span className="font-semibold">Landl (приманка)</span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-[#ff6b35]">
                  <XCircle className="w-4 h-4" />
                  <span className="font-semibold">Основной лендинг</span>
                </div>
              )}
            </div>

            <div className="p-3 rounded-lg bg-[#0f3460]/40 border border-[#2a3f5f]">
              <div className="text-xs text-[#8892a0] uppercase tracking-wide mb-1">В ручном блэклисте</div>
              <div className={diag.in_blacklist ? 'text-[#22c55e] font-semibold' : 'text-[#8892a0]'}>
                {diag.in_blacklist ? 'Да, заблокирован' : 'Нет'}
              </div>
            </div>

            <div className="p-3 rounded-lg bg-[#0f3460]/40 border border-[#2a3f5f]">
              <div className="text-xs text-[#8892a0] uppercase tracking-wide mb-1">Матчится с датацентром</div>
              {diag.datacenter_match ? (
                <div className="text-[#22c55e] font-semibold text-sm">
                  {diag.datacenter_match.provider}
                  <span className="ml-2 font-mono text-xs text-[#8892a0]">{diag.datacenter_match.cidr}</span>
                </div>
              ) : (
                <div className="text-[#8892a0]">Нет</div>
              )}
            </div>

            <div className="p-3 rounded-lg bg-[#0f3460]/40 border border-[#2a3f5f]">
              <div className="text-xs text-[#8892a0] uppercase tracking-wide mb-1">Тип устройства</div>
              <div className={diag.is_desktop ? 'text-[#06b6d4] font-semibold' : 'text-[#8892a0]'}>
                {diag.is_desktop ? 'ПК (десктоп)' : 'Мобильное / планшет'}
              </div>
            </div>
          </div>

          {/* Status of each toggle, so admin sees instantly if protection is off */}
          <div className="flex flex-wrap gap-2 mt-4">
            <StatusChip on={diag.toggles.protection_master_enabled} label="Мастер-защита" />
            <StatusChip on={diag.toggles.ip_blacklist_enabled} label="IP-блэклист" />
            <StatusChip on={diag.toggles.datacenter_protection_enabled} label="Датацентры" />
            <StatusChip on={diag.toggles.desktop_blocking_enabled} label="Блок ПК" />
          </div>

          {!diag.toggles.protection_master_enabled && (
            <div className="mt-3 flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#f59e0b' }} />
              <div className="text-xs text-amber-300">
                Мастер-защита выключена — ни одна блокировка не работает, даже если IP в списке ниже.
                Включи её в разделе «Защиты сайта» выше.
              </div>
            </div>
          )}
          {diag.toggles.protection_master_enabled && !diag.toggles.ip_blacklist_enabled && (
            <div className="mt-3 flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/30">
              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#f59e0b' }} />
              <div className="text-xs text-amber-300">
                Тумблер «Ручной IP-блэклист» выключен — добавленные IP игнорируются. Включи его в «Защитах сайта».
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add form */}
      <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5" style={{ color: '#ff6b35' }} />
          Добавить IP вручную
        </h3>
        <form onSubmit={handleAddSubmit} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr_auto] gap-3">
            <input
              type="text"
              value={newIp}
              onChange={(e) => setNewIp(e.target.value)}
              placeholder="185.123.45.67"
              className="px-4 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white font-mono placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35]"
              required
            />
            <input
              type="text"
              value={newReason}
              onChange={(e) => setNewReason(e.target.value)}
              placeholder="Причина (например: конкурент, скрапер)"
              maxLength={200}
              className="px-4 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35]"
            />
            <button
              type="submit"
              className="px-5 py-2 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded-lg font-bold text-white hover:shadow-lg hover:shadow-[#ff6b35]/50 transition-all whitespace-nowrap"
            >
              Забанить
            </button>
          </div>
          {addError && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 text-sm">
              <AlertTriangle className="w-4 h-4" />
              {addError}
            </div>
          )}
        </form>
      </div>

      {/* Blacklist */}
      <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Ban className="w-5 h-5 text-red-400" />
            Заблокированные ({list.length})
          </h3>
          <button
            onClick={loadAll}
            disabled={loading}
            className="text-[#8892a0] hover:text-white transition-colors"
            aria-label="Обновить"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {list.length === 0 ? (
          <p className="text-center text-[#8892a0] py-6">Список пуст</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[#8892a0] text-left border-b border-[#2a3f5f]">
                  <th className="pb-2 font-medium">IP-адрес</th>
                  <th className="pb-2 font-medium">Причина</th>
                  <th className="pb-2 font-medium">Добавлен</th>
                  <th className="pb-2 font-medium text-right">Действие</th>
                </tr>
              </thead>
              <tbody>
                {list.map((entry) => (
                  <tr key={entry.id} className="border-b border-[#2a3f5f]/50">
                    <td className="py-3 font-mono text-white">{entry.ip_address}</td>
                    <td className="py-3 text-[#8892a0]">{entry.reason || '—'}</td>
                    <td className="py-3 text-[#8892a0]">{fmtDate(entry.created_at)}</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => remove(entry.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Убрать
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent visitors for quick-ban */}
      <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-white">Последние посетители</h3>
            <p className="text-[#8892a0] text-xs mt-0.5">
              Уникальные IP за 7 дней — кликни «Забанить» чтобы заблокировать
            </p>
          </div>
        </div>

        {recent.length === 0 ? (
          <p className="text-center text-[#8892a0] py-6">Нет данных</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[#8892a0] text-left border-b border-[#2a3f5f]">
                  <th className="pb-2 font-medium">IP-адрес</th>
                  <th className="pb-2 font-medium">Визиты</th>
                  <th className="pb-2 font-medium">Гео</th>
                  <th className="pb-2 font-medium">Браузер</th>
                  <th className="pb-2 font-medium">Лендинг</th>
                  <th className="pb-2 font-medium">Последний</th>
                  <th className="pb-2 font-medium text-right">Действие</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r.ip_address} className="border-b border-[#2a3f5f]/50">
                    <td className="py-3 font-mono text-white">{r.ip_address}</td>
                    <td className="py-3 text-[#ff6b35] font-semibold">{r.visits}</td>
                    <td className="py-3 text-[#8892a0]">
                      {[r.city, r.country].filter(Boolean).join(', ') || '—'}
                    </td>
                    <td className="py-3 text-[#8892a0]">{r.browser || '—'}</td>
                    <td className="py-3 text-[#8892a0]">{r.landing_type || '—'}</td>
                    <td className="py-3 text-[#8892a0]">{fmtDate(r.last_seen)}</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => banFromRecent(r.ip_address)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#ff6b35]/10 border border-[#ff6b35]/40 text-[#ff6b35] hover:bg-[#ff6b35]/20 transition-all"
                      >
                        <Ban className="w-3.5 h-3.5" />
                        Забанить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
