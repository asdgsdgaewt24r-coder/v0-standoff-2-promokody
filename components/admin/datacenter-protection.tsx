'use client'

import { useEffect, useState } from 'react'

interface Range {
  id: number
  cidr: string
  provider: string
  enabled: boolean
  hit_count: number
  created_at: string
}

interface ProviderStat {
  provider: string
  total: number
  enabled: number
  hits: number
}

export default function DatacenterProtection() {
  const [enabled, setEnabled] = useState(false)
  const [ranges, setRanges] = useState<Range[]>([])
  const [stats, setStats] = useState<ProviderStat[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedProvider, setExpandedProvider] = useState<string | null>(null)
  const [newCidr, setNewCidr] = useState('')
  const [newProvider, setNewProvider] = useState('')
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/datacenter-ranges')
      if (res.ok) {
        const data = await res.json()
        setEnabled(!!data.enabled)
        setRanges(data.ranges || [])
        setStats(data.stats || [])
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const toggleMaster = async (next: boolean) => {
    setEnabled(next) // optimistic
    await fetch('/api/admin/datacenter-ranges', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ datacenter_protection_enabled: next }),
    })
  }

  const toggleProvider = async (provider: string, next: boolean) => {
    setRanges((prev) =>
      prev.map((r) => (r.provider === provider ? { ...r, enabled: next } : r))
    )
    setStats((prev) =>
      prev.map((s) =>
        s.provider === provider ? { ...s, enabled: next ? s.total : 0 } : s
      )
    )
    await fetch('/api/admin/datacenter-ranges', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider, enabled: next }),
    })
  }

  const toggleRange = async (id: number, next: boolean) => {
    setRanges((prev) => prev.map((r) => (r.id === id ? { ...r, enabled: next } : r)))
    await fetch(`/api/admin/datacenter-ranges/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enabled: next }),
    })
  }

  const deleteRange = async (id: number) => {
    if (!confirm('Удалить этот диапазон?')) return
    await fetch(`/api/admin/datacenter-ranges/${id}`, { method: 'DELETE' })
    setRanges((prev) => prev.filter((r) => r.id !== id))
    // reload stats to reflect totals
    load()
  }

  const addRange = async () => {
    setError('')
    if (!newCidr.trim()) {
      setError('Введи CIDR (пример: 1.2.3.0/24)')
      return
    }
    const res = await fetch('/api/admin/datacenter-ranges', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cidr: newCidr.trim(), provider: newProvider.trim() || 'Custom' }),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data?.error || 'Ошибка добавления')
      return
    }
    setNewCidr('')
    setNewProvider('')
    load()
  }

  // Group ranges by provider for the collapsible list
  const grouped = ranges.reduce<Record<string, Range[]>>((acc, r) => {
    if (!acc[r.provider]) acc[r.provider] = []
    acc[r.provider].push(r)
    return acc
  }, {})

  return (
    <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6 space-y-6">
      <div>
        <h2 className="text-xl font-bold">Защита от ботов (Datacenter protection)</h2>
        <p className="text-sm text-[#8892a0] mt-1">
          Боты из облачных хостингов (Yandex Cloud, AWS, Hetzner и др.) перенаправляются
          на лендинг <span className="text-[#ff6b35] font-semibold">landl</span> — это
          снижает нагрузку на сервер и скрывает настоящие лендинги от конкурентов.
          Обычные пользователи не затрагиваются (их интернет — Ростелеком, МТС, Билайн
          и т.п., а не датацентры).
        </p>
      </div>

      {/* Master switch */}
      <div
        className="p-4 rounded-lg cursor-pointer transition-all border-2"
        onClick={() => toggleMaster(!enabled)}
        style={{
          borderColor: enabled ? '#22c55e' : '#2a3f5f',
          backgroundColor: enabled ? 'rgba(34,197,94,0.08)' : '#0f3460',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-11 h-6 rounded-full flex items-center transition-all flex-shrink-0"
            style={{
              background: enabled ? '#22c55e' : '#2a3f5f',
              padding: 2,
              justifyContent: enabled ? 'flex-end' : 'flex-start',
            }}
          >
            <div className="w-5 h-5 rounded-full bg-white" />
          </div>
          <div className="flex-1">
            <div className="font-bold">
              {enabled ? 'Защита включена' : 'Защита выключена'}
            </div>
            <div className="text-sm text-[#8892a0]">
              Главный переключатель — при выключении все диапазоны игнорируются
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-[#8892a0]">Загрузка...</div>
      ) : (
        <>
          {/* Providers */}
          <div>
            <h3 className="font-semibold mb-3">Провайдеры</h3>
            <div className="space-y-2">
              {stats.map((s) => {
                const providerRanges = grouped[s.provider] || []
                const isOn = s.enabled > 0
                const isExpanded = expandedProvider === s.provider
                return (
                  <div
                    key={s.provider}
                    className="bg-[#0f3460] rounded-lg border border-[#2a3f5f] overflow-hidden"
                  >
                    <div className="flex items-center gap-3 p-3">
                      <button
                        type="button"
                        onClick={() => toggleProvider(s.provider, !isOn)}
                        className="flex-shrink-0"
                        aria-label={`Переключить ${s.provider}`}
                      >
                        <div
                          className="w-11 h-6 rounded-full flex items-center transition-all"
                          style={{
                            background: isOn ? '#22c55e' : '#2a3f5f',
                            padding: 2,
                            justifyContent: isOn ? 'flex-end' : 'flex-start',
                          }}
                        >
                          <div className="w-5 h-5 rounded-full bg-white" />
                        </div>
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold">{s.provider}</div>
                        <div className="text-xs text-[#8892a0]">
                          {s.enabled}/{s.total} активно · {s.hits.toLocaleString('ru')} блокировок
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedProvider(isExpanded ? null : s.provider)
                        }
                        className="text-xs text-[#ff6b35] hover:underline flex-shrink-0"
                      >
                        {isExpanded ? 'Скрыть' : `Показать ${providerRanges.length} подсети`}
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-[#2a3f5f] bg-[#0a0e1a]">
                        {providerRanges.map((r) => (
                          <div
                            key={r.id}
                            className="flex items-center gap-2 px-3 py-2 border-b border-[#1a2540] last:border-0"
                          >
                            <button
                              type="button"
                              onClick={() => toggleRange(r.id, !r.enabled)}
                              className="flex-shrink-0"
                            >
                              <div
                                className="w-9 h-5 rounded-full flex items-center transition-all"
                                style={{
                                  background: r.enabled ? '#22c55e' : '#2a3f5f',
                                  padding: 2,
                                  justifyContent: r.enabled ? 'flex-end' : 'flex-start',
                                }}
                              >
                                <div className="w-4 h-4 rounded-full bg-white" />
                              </div>
                            </button>
                            <code className="flex-1 font-mono text-sm text-[#cbd5e1]">
                              {r.cidr}
                            </code>
                            <span className="text-xs text-[#8892a0] w-20 text-right">
                              {Number(r.hit_count).toLocaleString('ru')} hits
                            </span>
                            <button
                              type="button"
                              onClick={() => deleteRange(r.id)}
                              className="text-red-400 hover:text-red-300 text-sm px-2"
                              aria-label="Удалить"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Add custom range */}
          <div className="bg-[#0f3460] border border-[#2a3f5f] rounded-lg p-4">
            <h3 className="font-semibold mb-3">Добавить свой диапазон</h3>
            <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2">
              <input
                type="text"
                value={newCidr}
                onChange={(e) => setNewCidr(e.target.value)}
                placeholder="CIDR, например 1.2.3.0/24"
                className="bg-[#0a0e1a] border border-[#2a3f5f] rounded px-3 py-2 text-white placeholder:text-[#6b7280]"
              />
              <input
                type="text"
                value={newProvider}
                onChange={(e) => setNewProvider(e.target.value)}
                placeholder="Провайдер (необязательно)"
                className="bg-[#0a0e1a] border border-[#2a3f5f] rounded px-3 py-2 text-white placeholder:text-[#6b7280]"
              />
              <button
                type="button"
                onClick={addRange}
                className="px-4 py-2 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded font-bold text-white hover:shadow-lg hover:shadow-[#ff6b35]/50 transition-all"
              >
                Добавить
              </button>
            </div>
            {error && <div className="text-red-400 text-sm mt-2">{error}</div>}
            <p className="text-xs text-[#8892a0] mt-2">
              Можно указать одиночный IP в формате <code>8.8.8.8/32</code>.
            </p>
          </div>
        </>
      )}
    </div>
  )
}
