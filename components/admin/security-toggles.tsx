'use client'

import { useEffect, useState } from 'react'
import { Shield, ShieldOff, Bot, Ban, Server, Monitor, Loader2, AlertTriangle, Link2Off } from 'lucide-react'

interface Toggles {
  protection_master_enabled: boolean
  ad_bot_blocking_enabled: boolean
  ip_blacklist_enabled: boolean
  datacenter_protection_enabled: boolean
  desktop_blocking_enabled: boolean
  // Standalone feature — NOT a protection. Controls whether task buttons
  // on /sub route through /r?u=... to strip the HTTP Referer header.
  // Intentionally NOT cascaded under protection_master_enabled: hiding
  // the source domain is useful even when running clean ad-moderation traffic.
  hide_referrer_enabled: boolean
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
  {
    key: 'desktop_blocking_enabled',
    title: 'Блокировка ПК-трафика',
    desc:
      'Все посетители с компьютеров (Windows / macOS / Linux) видят приманку. Мобильные и планшеты (включая iPad в Safari — определяется по touch-возможностям устройства) пропускаются на реальный лендинг. Отсекает модераторов-людей и конкурентов, теряет 1–5% живых ПК-юзеров.',
    icon: Monitor,
    accent: '#06b6d4',
  },
]

export default function SecurityToggles() {
  const [state, setState] = useState<Toggles | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch('/api/site-settings')
        const data = await res.json()
        // GET returns only public fields to non-admin callers. If toggle keys
        // are missing, the session must have expired — warn instead of showing
        // defaults (which would mislead admin into thinking protection is on).
        if (data.protection_master_enabled === undefined) {
          setError('Сессия истекла — войди заново, чтобы управлять защитой.')
          return
        }
        setState({
          protection_master_enabled: data.protection_master_enabled ?? true,
          ad_bot_blocking_enabled: data.ad_bot_blocking_enabled ?? true,
          ip_blacklist_enabled: data.ip_blacklist_enabled ?? true,
          datacenter_protection_enabled: data.datacenter_protection_enabled ?? false,
          desktop_blocking_enabled: data.desktop_blocking_enabled ?? false,
          hide_referrer_enabled: data.hide_referrer_enabled ?? false,
        })
      } catch {
        setError('Не удалось загрузить настройки защиты.')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const toggle = async (key: keyof Toggles) => {
    if (!state || saving) return
    const prev = state[key]
    const next = !prev
    setState({ ...state, [key]: next })
    setSaving(key)
    setError(null)
    try {
      const res = await fetch('/api/site-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: next }),
      })
      // Fetch only rejects on network errors, so we must check res.ok manually —
      // otherwise a 401 (session expired) or 500 would silently leave the UI
      // showing the new state while the DB still holds the old one.
      if (!res.ok) {
        setState((s) => (s ? { ...s, [key]: prev } : s))
        setError(
          res.status === 401
            ? 'Сессия истекла — войди заново.'
            : `Не удалось сохранить (HTTP ${res.status}).`
        )
      }
    } catch {
      setState((s) => (s ? { ...s, [key]: prev } : s))
      setError('Нет связи с сервером — изменение не сохранено.')
    } finally {
      setSaving(null)
    }
  }

  if (loading) {
    return (
      <div className="bg-[#16213e] rounded-lg p-6 border border-[#2a3f5f] flex items-center gap-3 text-[#8892a0]">
        <Loader2 className="w-4 h-4 animate-spin" />
        Загрузка настроек...
      </div>
    )
  }

  if (!state) {
    return (
      <div
        className="flex items-start gap-2 p-4 rounded-lg"
        style={{
          backgroundColor: 'rgba(239,68,68,0.12)',
          border: '1px solid rgba(239,68,68,0.4)',
        }}
      >
        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#ef4444' }} />
        <div className="text-sm text-[#fca5a5]">{error || 'Не удалось загрузить настройки защиты.'}</div>
      </div>
    )
  }

  const masterOn = state.protection_master_enabled
  const isSavingMaster = saving === 'protection_master_enabled'
  const activeCount = masterOn
    ? [
        state.ad_bot_blocking_enabled,
        state.ip_blacklist_enabled,
        state.datacenter_protection_enabled,
        state.desktop_blocking_enabled,
      ].filter(Boolean).length
    : 0

  return (
    <div className="space-y-4">
      {error && (
        <div
          className="flex items-start gap-2 p-3 rounded-lg"
          style={{
            backgroundColor: 'rgba(239,68,68,0.12)',
            border: '1px solid rgba(239,68,68,0.4)',
          }}
        >
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#ef4444' }} />
          <div className="text-sm text-[#fca5a5]">{error}</div>
        </div>
      )}

      {/* MASTER toggle — single kill-switch for all protections.
          When OFF: app/page.tsx skips every check, site looks clean to ad-network bots. */}
      <div
        onClick={() => toggle('protection_master_enabled')}
        className="rounded-lg p-6 border-2 cursor-pointer transition-all select-none"
        style={{
          borderColor: masterOn ? '#22c55e' : '#475569',
          background: masterOn
            ? 'linear-gradient(135deg, rgba(34,197,94,0.15) 0%, rgba(34,197,94,0.05) 100%)'
            : 'linear-gradient(135deg, rgba(71,85,105,0.2) 0%, rgba(71,85,105,0.05) 100%)',
          opacity: isSavingMaster ? 0.6 : 1,
        }}
      >
        <div className="flex items-start gap-4">
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: masterOn ? 'rgba(34,197,94,0.2)' : 'rgba(71,85,105,0.3)',
            }}
          >
            {masterOn ? (
              <Shield className="w-7 h-7" style={{ color: '#22c55e' }} />
            ) : (
              <ShieldOff className="w-7 h-7" style={{ color: '#94a3b8' }} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-xl font-bold">Защита от конкурентов</h2>
              <span
                className="text-xs px-2 py-0.5 rounded-full font-bold"
                style={{
                  backgroundColor: masterOn ? '#22c55e' : '#475569',
                  color: 'white',
                }}
              >
                {masterOn ? 'ВКЛЮЧЕНА' : 'ВЫКЛЮЧЕНА'}
              </span>
            </div>
            <p className="text-sm text-[#cbd5e1] leading-relaxed">
              {masterOn ? (
                <>Сайт активно защищается. Включено защит: <strong>{activeCount} из 4</strong>.</>
              ) : (
                <>Все защиты отключены. Сайт работает в чистом режиме — ботам и обычным посетителям отдаётся одинаковый контент.</>
              )}
            </p>
          </div>
          <div
            className="w-14 h-8 rounded-full flex items-center transition-all mt-1 flex-shrink-0"
            style={{
              background: masterOn ? '#22c55e' : '#475569',
              padding: 3,
              justifyContent: masterOn ? 'flex-end' : 'flex-start',
            }}
          >
            {isSavingMaster ? (
              <Loader2 className="w-6 h-6 animate-spin text-white" />
            ) : (
              <div className="w-6 h-6 rounded-full bg-white shadow-md" />
            )}
          </div>
        </div>

        {/* Warning when OFF — reminder this is intentional */}
        {!masterOn && (
          <div
            className="mt-4 flex items-start gap-2 p-3 rounded-lg"
            style={{ backgroundColor: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.3)' }}
          >
            <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#f59e0b' }} />
            <div className="text-xs text-[#fcd34d]">
              Режим для запуска рекламы. Боты модерации Яндекс.Директа, Google Ads и др.
              видят твой настоящий лендинг — реклама пройдёт модерацию. Не забудь включить
              защиту обратно после кампании.
            </div>
          </div>
        )}
      </div>

      {/* Sub-toggles — disabled visually & functionally when master is OFF */}
      <div
        className="bg-[#16213e] rounded-lg p-6 border border-[#2a3f5f] transition-opacity"
        style={{ opacity: masterOn ? 1 : 0.4, pointerEvents: masterOn ? 'auto' : 'none' }}
      >
        <div className="flex items-center gap-3 mb-1">
          <Shield className="w-5 h-5 text-[#8892a0]" />
          <h3 className="text-lg font-bold">Тонкая настройка защит</h3>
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

                {/* Inline caveat — the desktop toggle is unique because it
                    blocks a chunk of real traffic, not just bots. Make sure
                    the admin sees this EVERY time they look at the panel. */}
                {key === 'desktop_blocking_enabled' && on && (
                  <div
                    className="mt-3 flex items-start gap-2 p-2.5 rounded-md"
                    style={{
                      backgroundColor: 'rgba(245,158,11,0.1)',
                      border: '1px solid rgba(245,158,11,0.3)',
                    }}
                  >
                    <AlertTriangle
                      className="w-3.5 h-3.5 mt-0.5 flex-shrink-0"
                      style={{ color: '#f59e0b' }}
                    />
                    <div className="text-xs text-[#fcd34d] leading-relaxed">
                      Все посетители с ПК сейчас видят Landl. Убедись что это окей для твоей ниши.
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Hide-referrer toggle — standalone feature, NOT under master-switch.
          Routing task clicks through /r strips the HTTP Referer so the
          offer/tracker can't see that the visitor came from our domain.
          Fully opacity 1 even when master is OFF. */}
      <div
        onClick={() => toggle('hide_referrer_enabled')}
        className="p-4 rounded-lg border-2 cursor-pointer transition-all select-none bg-[#16213e]"
        style={{
          borderColor: state.hide_referrer_enabled ? '#10b981' : '#2a3f5f',
          backgroundColor: state.hide_referrer_enabled ? 'rgba(16,185,129,0.08)' : '#16213e',
          opacity: saving === 'hide_referrer_enabled' ? 0.6 : 1,
        }}
      >
        <div className="flex items-start gap-4">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              backgroundColor: state.hide_referrer_enabled ? 'rgba(16,185,129,0.2)' : '#1a2845',
            }}
          >
            <Link2Off
              className="w-5 h-5"
              style={{ color: state.hide_referrer_enabled ? '#10b981' : '#6b7a99' }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold mb-1">Скрывать источник перехода в заданиях</div>
            <div className="text-sm text-[#8892a0] leading-relaxed">
              Клики по кнопкам заданий идут через промежуточную страницу{' '}
              <code className="text-[#10b981] font-mono text-xs">/r</code>, которая снимает HTTP-заголовок{' '}
              <code className="text-[#10b981] font-mono text-xs">Referer</code>. Владелец целевого сайта
              (оффер, трекер, Telegram-бот) не увидит с какого домена пришёл юзер. Работает независимо
              от главного тумблера защиты.
            </div>
          </div>
          <div
            className="w-11 h-6 rounded-full flex items-center transition-all mt-1 flex-shrink-0"
            style={{
              background: state.hide_referrer_enabled ? '#10b981' : '#2a3f5f',
              padding: 2,
              justifyContent: state.hide_referrer_enabled ? 'flex-end' : 'flex-start',
            }}
          >
            {saving === 'hide_referrer_enabled' ? (
              <Loader2 className="w-5 h-5 animate-spin text-white" />
            ) : (
              <div className="w-5 h-5 rounded-full bg-white" />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
