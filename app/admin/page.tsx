'use client'

import { useEffect, useState } from 'react'
import { LogOut, Send, BarChart3, Users, Shield, ListChecks, Star, Trophy, Link2, Layout, Radar, Globe } from 'lucide-react'
import AnalyticsDashboard from '@/components/admin/analytics-dashboard'
import TasksEditor from '@/components/admin/tasks-editor'
import PushSender from '@/components/admin/push-sender'
import CompletionScreenEditor from '@/components/admin/completion-screen-editor'
import ReviewsEditor from '@/components/admin/reviews-editor'
import LinkShortener from '@/components/admin/link-shortener'
import VisitorLogger from '@/components/admin/visitor-logger'
import PlacementReport from '@/components/admin/placement-report'
import BrawlTasksEditor from '@/components/admin/brawl-tasks-editor'
import BrawlCompletionScreenEditor from '@/components/admin/brawl-completion-screen-editor'
import BrawlReviewsEditor from '@/components/admin/brawl-reviews-editor'

type Tab =
  | 'analytics'
  | 'logger'
  | 'placements'
  | 'notifications'
  | 'subscriptions'
  | 'landings'
  | 'security'
  | 'tasks'
  | 'reviews'
  | 'completion'
  | 'links'
  | 'brawl-tasks'
  | 'brawl-completion'
  | 'brawl-reviews'

type Landing = 'knife' | 'knife2' | 'hrc' | 'vault'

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
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loginAttempts, setLoginAttempts] = useState<LoginAttempt[]>([])
  const [activeLanding, setActiveLanding] = useState<Landing>('hrc')
  const [pushPromptOnCta, setPushPromptOnCta] = useState(false)
  const [loading, setLoading] = useState(false)
  const [notificationForm, setNotificationForm] = useState({
    title: '',
    body: '',
    icon: '',
  })
  const [subscriptionCount, setSubscriptionCount] = useState(0)

  useEffect(() => {
    checkSession()
  }, [])

  const checkSession = async () => {
    try {
      const response = await fetch('/api/admin/session', {
        credentials: 'same-origin',
        cache: 'no-store',
      })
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
      const [notifRes, settingsRes, countRes, loginRes] = await Promise.all([
        fetch('/api/push/history').then((r) => r.json()),
        fetch('/api/site-settings').then((r) => r.json()),
        fetch('/api/push/count').then((r) => r.json()),
        fetch('/api/admin/login-attempts').then((r) => r.json()).catch(() => []),
      ])

      if (Array.isArray(notifRes)) setNotifications(notifRes)

      if (settingsRes?.active_landing !== undefined) {
        const lnd = settingsRes.active_landing as string
        if (lnd === 'knife' || lnd === 'knife2' || lnd === 'hrc' || lnd === 'vault') {
          setActiveLanding(lnd)
        }
        setPushPromptOnCta(!!settingsRes.push_prompt_on_cta)
      }

      setSubscriptionCount(countRes?.count || 0)

      if (Array.isArray(loginRes)) setLoginAttempts(loginRes)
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
        credentials: 'same-origin',
        cache: 'no-store',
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
          active_landing: activeLanding,
          push_prompt_on_cta: pushPromptOnCta,
        }),
      })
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
        `Ошибка сохранения настроек:\n${(err as Error)?.message || 'сеть недоступна'}`
      )
    } finally {
      setLoading(false)
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#16213e] to-[#0a0e27] text-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#ff6b35]" />
      </div>
    )
  }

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
                <label className="block text-sm font-medium mb-2">Логин</label>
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
                <label className="block text-sm font-medium mb-2">Пароль</label>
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

      <div className="max-w-7xl mx-auto px-4 py-6 border-b border-[#2a3f5f]">
        <div className="flex gap-6 overflow-x-auto">
          {[
            { id: 'analytics' as Tab, label: 'Аналитика', icon: BarChart3 },
            { id: 'logger' as Tab, label: 'Логгер / анти-склик', icon: Radar },
            { id: 'placements' as Tab, label: 'Площадки РСЯ', icon: Globe },
            { id: 'tasks' as Tab, label: 'Задания /sub', icon: ListChecks },
            { id: 'completion' as Tab, label: 'Финальный экран', icon: Trophy },
            { id: 'reviews' as Tab, label: 'Отзывы /sub', icon: Star },
            { id: 'brawl-tasks' as Tab, label: 'Brawl Pass · Задания', icon: ListChecks },
            { id: 'brawl-completion' as Tab, label: 'Brawl Pass · Финал', icon: Trophy },
            { id: 'brawl-reviews' as Tab, label: 'Brawl Pass · Отзывы', icon: Star },
            { id: 'links' as Tab, label: 'Ссылки', icon: Link2 },
            { id: 'notifications' as Tab, label: 'Уведомления', icon: Send },
            { id: 'subscriptions' as Tab, label: 'Подписчики', icon: Users },
            { id: 'landings' as Tab, label: 'Лендинги', icon: Layout },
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

      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'analytics' && <AnalyticsDashboard />}

        {activeTab === 'logger' && <VisitorLogger />}

        {activeTab === 'placements' && <PlacementReport />}

        {activeTab === 'tasks' && <TasksEditor />}

        {activeTab === 'completion' && <CompletionScreenEditor />}

        {activeTab === 'reviews' && (
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
            <ReviewsEditor />
          </div>
        )}

        {activeTab === 'brawl-tasks' && <BrawlTasksEditor />}

        {activeTab === 'brawl-completion' && <BrawlCompletionScreenEditor />}

        {activeTab === 'brawl-reviews' && (
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
            <BrawlReviewsEditor />
          </div>
        )}

        {activeTab === 'links' && (
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
            <div className="mb-4">
              <h2 className="text-white text-xl font-bold">Сокращатель ссылок</h2>
              <p className="text-[#8892a0] text-sm mt-1">
                Формат:{' '}
                <span className="font-mono" style={{ color: '#ff6b35' }}>
                  yourdomain.com/go/XXXXXX
                </span>
              </p>
            </div>
            <LinkShortener />
          </div>
        )}

        {activeTab === 'notifications' && <PushSender />}

        {activeTab === 'subscriptions' && (
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Push-подписки</h2>
            <div className="p-4 bg-[#0f3460] rounded-lg text-center">
              <div className="text-3xl font-bold text-[#ff6b35] mb-2">{subscriptionCount}</div>
              <p className="text-[#8892a0]">Активных push-подписок</p>
            </div>
          </div>
        )}

        {activeTab === 'landings' && (
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6 space-y-4">
            <h2 className="text-xl font-bold mb-4">Переключение лендингов</h2>
            <p className="text-[#8892a0] mb-4">
              Выберите, какой лендинг показывать пользователям:
            </p>

            <div className="space-y-3">
              <LandingCard
                value="knife"
                active={activeLanding}
                onClick={setActiveLanding}
                title="Премиум нож"
                desc="Тёмный геймерский лендинг · /knife"
              />
              <LandingCard
                value="knife2"
                active={activeLanding}
                onClick={setActiveLanding}
                title="Премиум нож 2 (клон)"
                desc="Копия лендинга с ножом · /knife2"
              />
              <LandingCard
                value="hrc"
                active={activeLanding}
                onClick={setActiveLanding}
                title="HRC (Standoff 2 — editorial)"
                desc="Светлый brutalist-постер · редактируется во вкладке «HRC» · /hrc"
              />
              <LandingCard
                value="vault"
                active={activeLanding}
                onClick={setActiveLanding}
                title="VAULT (промокоды и гайды)"
                desc="Тёмный space-тематический лендинг · электрический синий + лаймовый"
              />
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
                  <div className="font-bold">Запрашивать пуш на /sub при переходе с «Премиум нож»</div>
                  <div className="text-sm text-[#8892a0] mt-1">
                    Когда включено — после нажатия «Получить промокод» на странице /sub
                    появится баннер и автоматически вызовется запрос разрешения на уведомления.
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

        {activeTab === 'security' && (
          <div className="space-y-6">
            <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Последние попытки входа в админку</h2>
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
                            <span
                              className={`px-2 py-1 rounded text-xs ${
                                attempt.success
                                  ? 'bg-green-500/20 text-green-400'
                                  : 'bg-red-500/20 text-red-400'
                              }`}
                            >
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
                <p>
                  <span className="text-[#8892a0]">Пользователь:</span> {currentUser?.username}
                </p>
                <p>
                  <span className="text-[#8892a0]">ID:</span> {currentUser?.id}
                </p>
                <p>
                  <span className="text-[#8892a0]">Срок сессии:</span> 7 дней
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

interface LandingCardProps {
  value: Landing
  active: Landing
  onClick: (v: Landing) => void
  title: string
  desc: string
}

function LandingCard({ value, active, onClick, title, desc }: LandingCardProps) {
  const selected = active === value
  return (
    <div
      className="p-4 border-2 rounded-lg cursor-pointer transition-all"
      onClick={() => onClick(value)}
      style={{
        borderColor: selected ? '#ff6b35' : '#2a3f5f',
        backgroundColor: selected ? 'rgba(255, 107, 53, 0.1)' : '#0f3460',
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-5 h-5 rounded border-2"
          style={{
            borderColor: selected ? '#ff6b35' : '#2a3f5f',
            backgroundColor: selected ? '#ff6b35' : 'transparent',
          }}
        />
        <div>
          <div className="font-bold">{title}</div>
          <div className="text-sm text-[#8892a0]">{desc}</div>
        </div>
      </div>
    </div>
  )
}
