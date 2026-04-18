'use client'

import { useEffect, useState } from 'react'
import { Shield, Bot, Ban, Server, Loader2 } from 'lucide-react'

interface Toggles {
  ad_bot_blocking_enabled: boolean
  ip_blacklist_enabled: boolean
  datacenter_protection_enabled: boolean
}

const TOGGLE_CONFIG: Array<{
  key: keyof Toggles
  title: string
  desc: string
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>
  accent: string
}> = [
  {
    key: 'ad_bot_blocking_enabled',
    title: 'Блокировка рекламных ботов',
    desc:
      'Боты модерации (YandexDirect, AdsBot-Google, Mail.ru и др.) при проверке посадочной страницы видят лендинг-приманку. Конкурент не может запустить рекламу на твой домен.',
    icon: Bot,
    accent: '#f59e0b',
  },
  {
    key: 'datacenter_protection_enabled',
    title: 'Блокировка датацентровых IP',
    desc:
      'Посетители с IP облачных провайдеров (Yandex Cloud, AWS, Hetzner и др.) получают лендинг-приманку. Тонкая настройка провайдеров — ниже в этом разделе.',
    icon: Server,
    accent: '#8b5cf6',
  },
  {
    key: 'ip_blacklist_enabled',
    title: 'Ручной IP-блэклист',
    desc:
      'Посетители с IP из твоего блэклиста получают лендинг-приманку. Управление списком — ниже в этом разделе.',
    icon: Ban,
    accent: '#ef4444',
  },
]

export default function SecurityToggles() {
  const [state, setState] = useState<Toggles | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/site-settings')
        const data = await res.json()
        setState({
          ad_bot_blocking_enabled: data.ad_bot_blocking_enabled ?? true,
          ip_blacklist_enabled: data.ip_blacklist_enabled ?? true,
          datacenter_protection_enabled: data.datacenter_protection_enabled ?? false,
        })
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const toggle = async (key: keyof Toggles) => {
    if (!state || saving) return
    const next = !state[key]
    setState({ ...state, [key]: next })
    setSaving(key)
    try {
      await fetch('/api/site-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: next }),
      })
    } catch {
      // rollback on failure
      setState((s) => (s ? { ...s, [key]: !next } : s))
    } finally {
      setSaving(null)
    }
  }

  if (loading || !state) {
    return (
      <div className="bg-[#16213e] rounded-lg p-6 border border-[#2a3f5f] flex items-center gap-3 text-[#8892a0]">
        <Loader2 className="w-4 h-4 animate-spin" />
        Загрузка настроек...
      </div>
    )
  }

  const activeCount = Object.values(state).filter(Boolean).length

  return (
    <div className="bg-[#16213e] rounded-lg p-6 border border-[#2a3f5f]">
      <div className="flex items-center gap-3 mb-1">
        <Shield className="w-6 h-6 text-[#22c55e]" />
        <h2 className="text-xl font-bold">Защиты сайта</h2>
        <span className="ml-auto text-xs text-[#8892a0]">
          Активно: {activeCount} из 3
        </span>
      </div>
      <p className="text-sm text-[#8892a0] mb-5">
        Каждую защиту можно включить или выключить отдельно. Изменения применяются мгновенно.
      </p>

      <div className="space-y-3">
        {TOGGLE_CONFIG.map(({ key, title, desc, icon: Icon, accent }) => {
          const on = state[key]
          const isSaving = saving === key
          return (
            <div
              key={key}
              onClick={() => toggle(key)}
              className="p-4 rounded-lg border-2 cursor-pointer transition-all select-none"
              style={{
                borderColor: on ? accent : '#2a3f5f',
                backgroundColor: on ? `${accent}14` : '#0f1a2e',
                opacity: isSaving ? 0.6 : 1,
              }}
            >
              <div className="flex items-start gap-4">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: on ? `${accent}22` : '#1a2845' }}
                >
                  <Icon className="w-5 h-5" style={{ color: on ? accent : '#6b7a99' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold mb-1">{title}</div>
                  <div className="text-sm text-[#8892a0] leading-relaxed">{desc}</div>
                </div>
                <div
                  className="w-11 h-6 rounded-full flex items-center transition-all mt-1 flex-shrink-0"
                  style={{
                    background: on ? accent : '#2a3f5f',
                    padding: 2,
                    justifyContent: on ? 'flex-end' : 'flex-start',
                  }}
                >
                  {isSaving ? (
                    <Loader2 className="w-5 h-5 animate-spin text-white" />
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-white" />
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
