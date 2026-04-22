'use client'

import { useEffect, useState } from 'react'
import { LogOut, Send, BarChart3, Settings, Users, Shield, ListChecks, Star, Trophy, Link2, Layout, Tag, Smartphone, Gamepad2 } from 'lucide-react'
import AnalyticsDashboard from '@/components/admin/analytics-dashboard'
import TasksEditor from '@/components/admin/tasks-editor'
import PushSender from '@/components/admin/push-sender'
import CompletionScreenEditor from '@/components/admin/completion-screen-editor'
import ReviewsEditor from '@/components/admin/reviews-editor'
import LinkShortener from '@/components/admin/link-shortener'
import IpBlacklistEditor from '@/components/admin/ip-blacklist-editor'
import DatacenterProtection from '@/components/admin/datacenter-protection'
import SecurityToggles from '@/components/admin/security-toggles'
import ProtectionLogViewer from '@/components/admin/protection-log-viewer'
import PromocodesEditor from '@/components/admin/promocodes-editor'
import TopAppsEditor from '@/components/admin/top-apps-editor'
import HrcEditor from '@/components/admin/hrc-editor'

type Tab = 'analytics' | 'notifications' | 'settings' | 'subscriptions' | 'landings' | 'security' | 'tasks' | 'reviews' | 'completion' | 'links' | 'promocodes' | 'topapps' | 'hrc'

interface Analytics {
  event_type: string
  count: number
}

interface Notification {
  id: string
  title: string
  body: string
  sent_at: string
  recipient_count: number
}

interface LoginAttempt {
  id: string
  username: string
  success: boolean
  ip_address: string
  attempted_at: string
}

interface AdminUser {
  id: string
  username: string
}

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  
  const [activeTab, setActiveTab] = useState<Tab>('analytics')
  const [analytics, setAnalytics] = useState<Analytics[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loginAttempts, setLoginAttempts] = useState<LoginAttempt[]>([])
  const [redirectUrl, setRedirectUrl] = useState('')
  const [regRedirectUrl, setRegRedirectUrl] = useState('')
  const [activeLanding, setActiveLanding] = useState<
    | 'promo'
    | 'knife'
    | 'knife2'
    | 'landl'
    | 'knife111'
    | 'promocodes'
    | 'gamelend1'
    | 'onewin'
    | 'hrc'
  >('promo')
  const [pushPromptOnCta, setPushPromptOnCta] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notificationForm, setNotificationForm] = useState({
    title: '',
    body: '',
    icon: '',
  })
  const [subscriptionCount, setSubscriptionCount] = useState(0)

  // Check session on mount
  useEffect(() => {
    checkSession()
  }, [])

  const checkSession = async () => {
    try {
      const response = await fetch('/api/admin/session')
      const data = await response.json()
      
      if (data.authenticated && data.user) {
        setAuthenticated(true)
        setCurrentUser(data.user)
        loadDashboardData()
      }
    } catch {
      // silent
    } finally {
      setCheckingSession(false)
    }
  }

  const loadDashboardData = async () => {
    try {
      const [analyticsRes, notifRes, settingsRes, countRes] = await Promise.all([
        fetch('/api/analytics/list?range=all').then(r => r.json()),
        fetch('/api/push/history').then(r => r.json()),
        fetch('/api/site-settings').then(r => r.json()),
        fetch('/api/push/count').then(r => r.json()),
      ])

      if (Array.isArray(analyticsRes)) {
        const grouped = analyticsRes.reduce(
          (acc: Record<string, number>, item: { event_type: string }) => {
            acc[item.event_type] = (acc[item.event_type] || 0) + 1
            return acc
          },
          {}
        )
        setAnalytics(
          Object.entries(grouped).map(([type, count]) => ({
            event_type: type,
            count: count as number,
          }))
        )
      }

      if (Array.isArray(notifRes)) setNotifications(notifRes)

      if (settingsRes?.redirect_url !== undefined) {
        setRedirectUrl(settingsRes.redirect_url)
        setRegRedirectUrl(settingsRes.reg_redirect_url || '')
        setActiveLanding(settingsRes.active_landing || 'promo')
        setPushPromptOnCta(!!settingsRes.push_prompt_on_cta)
      }

      setSubscriptionCount(countRes?.count || 0)
    } catch {
      // silent
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoginError('')
    setLoginLoading(true)

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setLoginError(data.error || 'Ошибка входа')
        return
      }

      setAuthenticated(true)
      setCurrentUser(data.user)
      setUsername('')
      setPassword('')
      loadDashboardData()
    } catch {
      setLoginError('Ошибка подключения к серверу')
    } finally {
      setLoginLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' })
    } catch {
      // silent
    } finally {
      setAuthenticated(false)
      setCurrentUser(null)
    }
  }

  const sendNotification = async () => {
    if (!notificationForm.title || !notificationForm.body) {
      alert('Пожалуйста, заполните все поля')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: notificationForm.title,
          body: notificationForm.body,
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error)
      setNotificationForm({ title: '', body: '', icon: '' })
      alert(`Отправлено ${json.sent} из ${json.total} подписчиков`)
      loadDashboardData()
    } catch {
      alert('Ошибка отправки уведомления')
    } finally {
      setLoading(false)
    }
  }

  const updateSettings = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/site-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          redirect_url: redirectUrl,
          reg_redirect_url: regRedirectUrl,
          active_landing: activeLanding,
          push_prompt_on_cta: pushPromptOnCta,
        }),
      })
      // Parse response body whether success or error so we can show the
      // real reason (missing migration, CHECK violation, etc.) instead of
      // a generic "Ошибка сохранения настроек" that gives the admin
      // nothing to act on.
      const data = (await res.json().catch(() => ({}))) as {
        error?: string
        skipped?: string[]
      }
      if (!res.ok) {
        alert(`Ошибка сохранения:\n\n${data.error || `HTTP ${res.status}`}`)
        return
      }
      if (data.skipped && data.skipped.length > 0) {
        alert(
          `Настройки сохранены частично.\n\n` +
            `Пропущены (нет колонок — запусти миграции): ` +
            data.skipped.join(', ')
        )
      } else {
        alert('Настройки сохранены!')
      }
    } catch (err) {
      alert(
        `Ошибка сохранения настроек:\n${
          (err as Error)?.message || 'сеть недоступна'
        }`
      )
    } finally {
      setLoading(false)
    }
  }

  // Loading state
  if (checkingSession) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#16213e] to-[#0a0e27] text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ff6b35]" />
      </div>
    )
  }

  // Login form
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#16213e] to-[#0a0e27] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-8">
            <h1 className="text-3xl font-bold mb-2 text-center text-[#ff6b35]">
              Панель администратора
            </h1>
            <p className="text-center text-[#8892a0] mb-6">
              Введите учетные данные для входа
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Логин
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35]"
                  placeholder="admin"
                  autoComplete="username"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Пароль
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35]"
                  placeholder="Введите пароль"
                  autoComplete="current-password"
                />
              </div>

              {loginError && (
                <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 text-sm">
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full px-4 py-2 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded-lg font-bold text-white hover:shadow-lg hover:shadow-[#ff6b35]/50 transition-all disabled:opacity-50"
              >
                {loginLoading ? 'Вход...' : 'Войти'}
              </button>
            </form>

            <p className="text-center text-[#8892a0] text-xs mt-4">
              Сессия сохраняется на 7 дней
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#16213e] to-[#0a0e27] text-white">
      {/* Header */}
      <header className="border-b border-[#2a3f5f] bg-[#0a0e27]/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Панель управления</h1>
            {currentUser && (
              <p className="text-sm text-[#8892a0]">Вы вошли как: {currentUser.username}</p>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-[#8892a0] hover:text-[#ff6b35] transition-colors"
          >
            <LogOut size={20} />
            Выйти
          </button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-6 border-b border-[#2a3f5f]">
        <div className="flex gap-6 overflow-x-auto">
          {[
            { id: 'analytics' as Tab, label: 'Аналитика', icon: BarChart3 },
            { id: 'tasks' as Tab, label: 'Задания /sub', icon: ListChecks },
            { id: 'completion' as Tab, label: 'Финальный экран', icon: Trophy },
            { id: 'reviews' as Tab, label: 'Отзывы', icon: Star },
            { id: 'links' as Tab, label: 'Ссылки', icon: Link2 },
            { id: 'promocodes' as Tab, label: 'Промокоды', icon: Tag },
            { id: 'topapps' as Tab, label: 'Топ приложений', icon: Smartphone },
            { id: 'hrc' as Tab, label: 'HRC (Standoff 2)', icon: Gamepad2 },
            { id: 'notifications' as Tab, label: 'Уведомления', icon: Send },
            { id: 'subscriptions' as Tab, label: 'Подписчики', icon: Users },
            { id: 'landings' as Tab, label: 'Лендинги', icon: Layout },
            { id: 'settings' as Tab, label: 'Настройки', icon: Settings },
            { id: 'security' as Tab, label: 'Безопасность', icon: Shield },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`pb-2 px-2 flex items-center gap-2 whitespace-nowrap transition-colors ${
                activeTab === id
                  ? 'text-[#ff6b35] border-b-2 border-[#ff6b35]'
                  : 'text-[#8892a0] hover:text-white'
              }`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Analytics Tab */}
        {activeTab === 'analytics' && <AnalyticsDashboard />}

        {/* Tasks Tab */}
        {activeTab === 'tasks' && <TasksEditor />}

        {/* Promocodes Tab — CRUD for categories + codes used by the
            promocodes landing (active_landing === 'promocodes'). */}
        {activeTab === 'promocodes' && <PromocodesEditor />}

        {/* Top-apps Tab — CRUD for the editorial "Top-10 mobile apps"
            landing (active_landing === 'gamelend1' or /gamelend1 direct). */}
        {activeTab === 'topapps' && <TopAppsEditor />}

        {/* HRC Tab — editable copy for the HRC (Standoff 2) landing.
            Renders on /hrc and when active_landing === 'hrc'. */}
        {activeTab === 'hrc' && <HrcEditor />}

        {/* Completion Screen Tab */}
        {activeTab === 'completion' && <CompletionScreenEditor />}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
            <ReviewsEditor />
          </div>
        )}

        {/* Links Tab */}
        {activeTab === 'links' && (
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
            <div className="mb-4">
              <h2 className="text-white text-xl font-bold">Сокращатель ссылок</h2>
              <p className="text-[#8892a0] text-sm mt-1">
                Формат: <span className="font-mono" style={{ color: '#ff6b35' }}>yourdomain.com/go/XXXXXX</span>
              </p>
            </div>
            <LinkShortener />
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && <PushSender />}

        {/* Subscriptions Tab */}
        {activeTab === 'subscriptions' && (
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Push-подписки</h2>
            <div className="p-4 bg-[#0f3460] rounded-lg text-center">
              <div className="text-3xl font-bold text-[#ff6b35] mb-2">{subscriptionCount}</div>
              <p className="text-[#8892a0]">Активных push-подписок</p>
            </div>
          </div>
        )}

        {/* Landings Tab */}
        {activeTab === 'landings' && (
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold mb-4">Переключение лендингов</h2>
            <p className="text-[#8892a0] mb-4">Выберите, какой лендинг показывать пользователям:</p>
            
            <div className="space-y-3">
              <div 
                className="p-4 border-2 rounded-lg cursor-pointer transition-all"
                onClick={() => setActiveLanding('promo')}
                style={{
                  borderColor: activeLanding === 'promo' ? '#ff6b35' : '#2a3f5f',
                  backgroundColor: activeLanding === 'promo' ? 'rgba(255, 107, 53, 0.1)' : '#0f3460'
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded border-2" style={{
                    borderColor: activeLanding === 'promo' ? '#ff6b35' : '#2a3f5f',
                    backgroundColor: activeLanding === 'promo' ? '#ff6b35' : 'transparent'
                  }} />
                  <div>
                    <div className="font-bold">Промокоды (Яндекс Директ)</div>
                    <div className="text-sm text-[#8892a0]">Белый лендинг для рекламы</div>
                  </div>
                </div>
              </div>

              <div 
                className="p-4 border-2 rounded-lg cursor-pointer transition-all"
                onClick={() => setActiveLanding('knife')}
                style={{
                  borderColor: activeLanding === 'knife' ? '#ff6b35' : '#2a3f5f',
                  backgroundColor: activeLanding === 'knife' ? 'rgba(255, 107, 53, 0.1)' : '#0f3460'
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded border-2" style={{
                    borderColor: activeLanding === 'knife' ? '#ff6b35' : '#2a3f5f',
                    backgroundColor: activeLanding === 'knife' ? '#ff6b35' : 'transparent'
                  }} />
                  <div>
                    <div className="font-bold">Премиум нож</div>
                    <div className="text-sm text-[#8892a0]">Темный геймерский лендинг</div>
                  </div>
                </div>
              </div>

              <div
                className="p-4 border-2 rounded-lg cursor-pointer transition-all"
                onClick={() => setActiveLanding('knife2')}
                style={{
                  borderColor: activeLanding === 'knife2' ? '#ff6b35' : '#2a3f5f',
                  backgroundColor: activeLanding === 'knife2' ? 'rgba(255, 107, 53, 0.1)' : '#0f3460'
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded border-2" style={{
                    borderColor: activeLanding === 'knife2' ? '#ff6b35' : '#2a3f5f',
                    backgroundColor: activeLanding === 'knife2' ? '#ff6b35' : 'transparent'
                  }} />
                  <div>
                    <div className="font-bold">Премиум нож 2 (клон)</div>
                    <div className="text-sm text-[#8892a0]">Копия лендинга с ножом</div>
                  </div>
                </div>
              </div>

              <div
                className="p-4 border-2 rounded-lg cursor-pointer transition-all"
                onClick={() => setActiveLanding('landl')}
                style={{
                  borderColor: activeLanding === 'landl' ? '#ff6b35' : '#2a3f5f',
                  backgroundColor: activeLanding === 'landl' ? 'rgba(255, 107, 53, 0.1)' : '#0f3460'
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded border-2" style={{
                    borderColor: activeLanding === 'landl' ? '#ff6b35' : '#2a3f5f',
                    backgroundColor: activeLanding === 'landl' ? '#ff6b35' : 'transparent'
                  }} />
                  <div>
                    <div className="font-bold">Landl</div>
                    <div className="text-sm text-[#8892a0]">Тёмный лендинг Standoff 2 Hub</div>
                  </div>
                </div>
              </div>

              <div
                className="p-4 border-2 rounded-lg cursor-pointer transition-all"
                onClick={() => setActiveLanding('knife111')}
                style={{
                  borderColor: activeLanding === 'knife111' ? '#ff6b35' : '#2a3f5f',
                  backgroundColor: activeLanding === 'knife111' ? 'rgba(255, 107, 53, 0.1)' : '#0f3460'
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded border-2" style={{
                    borderColor: activeLanding === 'knife111' ? '#ff6b35' : '#2a3f5f',
                    backgroundColor: activeLanding === 'knife111' ? '#ff6b35' : 'transparent'
                  }} />
                  <div>
                    <div className="font-bold">Премиум нож (промокод)</div>
                    <div className="text-sm text-[#8892a0]">С формой промокода и спойлером · /knife111</div>
                  </div>
                </div>
              </div>

              {/* Top mobile apps landing (gamelend1) — editorial list,
                  ЯД-compliant. Entries managed in "Топ приложений" tab. */}
              <div
                className="p-4 border-2 rounded-lg cursor-pointer transition-all"
                onClick={() => setActiveLanding('gamelend1')}
                style={{
                  borderColor: activeLanding === 'gamelend1' ? '#ff6b35' : '#2a3f5f',
                  backgroundColor: activeLanding === 'gamelend1' ? 'rgba(255, 107, 53, 0.1)' : '#0f3460',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-5 h-5 rounded border-2"
                    style={{
                      borderColor: activeLanding === 'gamelend1' ? '#ff6b35' : '#2a3f5f',
                      backgroundColor: activeLanding === 'gamelend1' ? '#ff6b35' : 'transparent',
                    }}
                  />
                  <div>
                    <div className="font-bold">Топ-100 приложений 2026 (Яндекс.Директ)</div>
                    <div className="text-sm text-[#8892a0]">
                      100 приложений с ссылками на App Store и Google Play · /gamelend1
                    </div>
                  </div>
                </div>
              </div>

              {/* 1WIN landing (/jtfyudyhdf1d) — gambling promo page with
                  rotating winners ticker and sticky bonus banner. The
                  main CTA routes to /reg which gates on the security
                  stack before redirecting to reg_redirect_url. */}
              <div
                className="p-4 border-2 rounded-lg cursor-pointer transition-all"
                onClick={() => setActiveLanding('onewin')}
                style={{
                  borderColor: activeLanding === 'onewin' ? '#ff6b35' : '#2a3f5f',
                  backgroundColor: activeLanding === 'onewin' ? 'rgba(255, 107, 53, 0.1)' : '#0f3460',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-5 h-5 rounded border-2"
                    style={{
                      borderColor: activeLanding === 'onewin' ? '#ff6b35' : '#2a3f5f',
                      backgroundColor: activeLanding === 'onewin' ? '#ff6b35' : 'transparent',
                    }}
                  />
                  <div>
                    <div className="font-bold">1WIN (бело-синий)</div>
                    <div className="text-sm text-[#8892a0]">
                      Live-выигрыши · бонус 5000 ₽ · /jtfyudyhdf1d · CTA → /reg
                    </div>
                  </div>
                </div>
              </div>

              {/* Promocodes landing — whitelist-compliant (Yandex.Direct),
                  categories + codes managed in the dedicated admin tab. */}
              <div
                className="p-4 border-2 rounded-lg cursor-pointer transition-all"
                onClick={() => setActiveLanding('promocodes')}
                style={{
                  borderColor: activeLanding === 'promocodes' ? '#ff6b35' : '#2a3f5f',
                  backgroundColor: activeLanding === 'promocodes' ? 'rgba(255, 107, 53, 0.1)' : '#0f3460',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-5 h-5 rounded border-2"
                    style={{
                      borderColor: activeLanding === 'promocodes' ? '#ff6b35' : '#2a3f5f',
                      backgroundColor: activeLanding === 'promocodes' ? '#ff6b35' : 'transparent',
                    }}
                  />
                  <div>
                    <div className="font-bold">Промокоды (Яндекс.Директ)</div>
                    <div className="text-sm text-[#8892a0]">
                      Каталог промокодов по категориям · правовая информация · /
                    </div>
                  </div>
                </div>
              </div>

              {/* HRC landing — editorial/brutalist Standoff 2 community page.
                  Editable copy from the dedicated "HRC" admin tab. */}
              <div
                className="p-4 border-2 rounded-lg cursor-pointer transition-all"
                onClick={() => setActiveLanding('hrc')}
                style={{
                  borderColor: activeLanding === 'hrc' ? '#ff6b35' : '#2a3f5f',
                  backgroundColor: activeLanding === 'hrc' ? 'rgba(255, 107, 53, 0.1)' : '#0f3460',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-5 h-5 rounded border-2"
                    style={{
                      borderColor: activeLanding === 'hrc' ? '#ff6b35' : '#2a3f5f',
                      backgroundColor: activeLanding === 'hrc' ? '#ff6b35' : 'transparent',
                    }}
                  />
                  <div>
                    <div className="font-bold">HRC (Standoff 2 — editorial)</div>
                    <div className="text-sm text-[#8892a0]">
                      Светлый brutalist-постер · редактируется во вкладке «HRC» · /hrc
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Push prompt toggle */}
            <div
              className="mt-6 p-4 border-2 rounded-lg cursor-pointer transition-all"
              onClick={() => setPushPromptOnCta(!pushPromptOnCta)}
              style={{
                borderColor: pushPromptOnCta ? '#22c55e' : '#2a3f5f',
                backgroundColor: pushPromptOnCta ? 'rgba(34,197,94,0.08)' : '#0f3460',
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-11 h-6 rounded-full flex items-center transition-all mt-0.5 flex-shrink-0"
                  style={{
                    background: pushPromptOnCta ? '#22c55e' : '#2a3f5f',
                    padding: 2,
                    justifyContent: pushPromptOnCta ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div className="w-5 h-5 rounded-full bg-white" />
                </div>
                <div className="flex-1">
                  <div className="font-bold">Запрашивать пуш на /sub при переходе с лендинга "Премиум нож"</div>
                  <div className="text-sm text-[#8892a0] mt-1">
                    Когда включено — после нажатия на «Получить промокод» на странице /sub
                    появится баннер и автоматически вызовется запрос разрешения на уведомления.
                    Переход не задерживается, конверсия сохраняется.
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={updateSettings}
              disabled={loading}
              className="mt-6 px-6 py-2 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded-lg font-bold text-white hover:shadow-lg hover:shadow-[#ff6b35]/50 transition-all disabled:opacity-50 w-full"
            >
              {loading ? 'Сохранение...' : 'Сохранить выбор'}
            </button>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold mb-4">Параметры сайта</h2>
            <div>
              <label className="block text-sm font-medium mb-2">URL для перенаправления</label>
              <input
                type="text"
                value={redirectUrl}
                onChange={(e) => setRedirectUrl(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35]"
                placeholder="https://t.me/standoff2codes"
              />
              <p className="text-xs text-[#8892a0] mt-2">
                URL, на который будут перенаправляться пользователи при нажатии кнопки
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                URL для /reg (1WIN редирект)
              </label>
              <input
                type="text"
                value={regRedirectUrl}
                onChange={(e) => setRegRedirectUrl(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35]"
                placeholder="https://1wingku.top/?p=abcd"
              />
              <p className="text-xs text-[#8892a0] mt-2">
                Куда редиректятся живые посетители со страницы /reg (клик по
                кнопке на лендинге 1WIN). Боты/десктоп/датацентры/блэклист
                увидят лендинг &laquo;Топ-100 приложений&raquo;. Если поле
                пустое — используется основной URL выше.
              </p>
            </div>
            <button
              onClick={updateSettings}
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded-lg font-bold text-white hover:shadow-lg hover:shadow-[#ff6b35]/50 transition-all disabled:opacity-50"
            >
              {loading ? 'Сохранение...' : 'Сохранить параметры'}
            </button>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <SecurityToggles />
            <ProtectionLogViewer />
            <DatacenterProtection />
            <IpBlacklistEditor />

            <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Последние попытки входа</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#2a3f5f]">
                      <th className="text-left py-3 px-2 text-[#8892a0]">Логин</th>
                      <th className="text-left py-3 px-2 text-[#8892a0]">Статус</th>
                      <th className="text-left py-3 px-2 text-[#8892a0]">IP</th>
                      <th className="text-left py-3 px-2 text-[#8892a0]">Дата</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loginAttempts.length > 0 ? (
                      loginAttempts.map((attempt) => (
                        <tr key={attempt.id} className="border-b border-[#2a3f5f]/50">
                          <td className="py-3 px-2">{attempt.username}</td>
                          <td className="py-3 px-2">
                            <span className={`px-2 py-1 rounded text-xs ${
                              attempt.success 
                                ? 'bg-green-500/20 text-green-400' 
                                : 'bg-red-500/20 text-red-400'
                            }`}>
                              {attempt.success ? 'Успех' : 'Неудача'}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-[#8892a0]">{attempt.ip_address}</td>
                          <td className="py-3 px-2 text-[#8892a0]">
                            {new Date(attempt.attempted_at).toLocaleString('ru-RU')}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-[#8892a0]">
                          Нет данных о попытках входа
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Информация о сессии</h2>
              <div className="space-y-2 text-sm">
                <p><span className="text-[#8892a0]">Пользователь:</span> {currentUser?.username}</p>
                <p><span className="text-[#8892a0]">ID:</span> {currentUser?.id}</p>
                <p><span className="text-[#8892a0]">Срок сессии:</span> 7 дней</p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
