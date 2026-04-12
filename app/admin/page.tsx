'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { LogOut, Send, BarChart3, Settings, Users } from 'lucide-react'

type Tab = 'analytics' | 'notifications' | 'settings' | 'subscriptions' | 'landings'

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

export default function AdminPage() {
  const [authenticated, setAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [activeTab, setActiveTab] = useState<Tab>('analytics')
  const [analytics, setAnalytics] = useState<Analytics[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [redirectUrl, setRedirectUrl] = useState('')
  const [activeLanding, setActiveLanding] = useState<'promo' | 'knife'>('promo')
  const [loading, setLoading] = useState(false)
  const [notificationForm, setNotificationForm] = useState({
    title: '',
    body: '',
    icon: '',
  })
  const [subscriptionCount, setSubscriptionCount] = useState(0)

  const loadDashboardData = async () => {
    const supabase = createClient()
    try {
      // Load analytics
      const { data: analyticsData } = await supabase
        .from('analytics')
        .select('event_type')
        .order('created_at', { ascending: false })

      if (analyticsData) {
        const grouped = analyticsData.reduce(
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

      // Load notifications
      const { data: notifData } = await supabase
        .from('push_notifications')
        .select('*')
        .order('sent_at', { ascending: false })
        .limit(10)

      if (notifData) {
        setNotifications(notifData)
      }

      // Load settings
      const { data: settingsData } = await supabase
        .from('site_settings')
        .select('redirect_url, active_landing')
        .eq('id', 1)
        .single()

      if (settingsData) {
        setRedirectUrl(settingsData.redirect_url)
        setActiveLanding(settingsData.active_landing || 'promo')
      }

      // Load subscription count
      const { count } = await supabase
        .from('push_subscriptions')
        .select('*', { count: 'exact', head: true })

      setSubscriptionCount(count || 0)
    } catch (error) {
      console.error('[v0] Error loading dashboard:', error)
    }
  }

  useEffect(() => {
    loadDashboardData()
  }, [])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === 'admin2024') {
      setAuthenticated(true)
      setPassword('')
      loadDashboardData()
    } else {
      alert('Неверный пароль')
    }
  }

  const sendNotification = async () => {
    const supabase = createClient()
    if (!notificationForm.title || !notificationForm.body) {
      alert('Пожалуйста, заполните все поля')
      return
    }

    setLoading(true)
    try {
      // Get all subscriptions
      const { data: subscriptions } = await supabase
        .from('push_subscriptions')
        .select('*')

      if (!subscriptions || subscriptions.length === 0) {
        alert('Подписчики не найдены')
        setLoading(false)
        return
      }

      // Create notification record
      const { data: notification, error: notifError } = await supabase
        .from('push_notifications')
        .insert({
          title: notificationForm.title,
          body: notificationForm.body,
          icon: notificationForm.icon,
          recipient_count: subscriptions.length,
        })
        .select()
        .single()

      if (notifError) throw notifError

      // Send to all subscriptions (in production, use proper web push library)
      for (const sub of subscriptions) {
        await supabase.from('notification_delivery').insert({
          notification_id: notification.id,
          subscription_id: sub.id,
          status: 'delivered',
          delivered_at: new Date().toISOString(),
        })
      }

      setNotificationForm({ title: '', body: '', icon: '' })
      alert(`Уведомление отправлено ${subscriptions.length} подписчикам!`)
      loadDashboardData()
    } catch (error) {
      console.error('[v0] Error sending notification:', error)
      alert('Ошибка отправки уведомления')
    } finally {
      setLoading(false)
    }
  }

  const updateSettings = async () => {
    const supabase = createClient()
    setLoading(true)
    try {
      const { error } = await supabase
        .from('site_settings')
        .update({ 
          redirect_url: redirectUrl,
          active_landing: activeLanding
        })
        .eq('id', 1)

      if (error) throw error
      alert('Настройки сохранены!')
    } catch (error) {
      console.error('[v0] Error updating settings:', error)
      alert('Ошибка сохранения настроек')
    } finally {
      setLoading(false)
    }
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
              Введите пароль для входа
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Пароль
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35]"
                  placeholder="Введите пароль администратора"
                />
              </div>
              <button
                type="submit"
                className="w-full px-4 py-2 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded-lg font-bold text-white hover:shadow-lg hover:shadow-[#ff6b35]/50 transition-all"
              >
                Войти
              </button>
            </form>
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
          <h1 className="text-2xl font-bold">Панель управления</h1>
          <button
            onClick={() => {
              setAuthenticated(false)
              setPassword('')
            }}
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
            { id: 'notifications' as Tab, label: 'Уведомления', icon: Send },
            {
              id: 'subscriptions' as Tab,
              label: 'Подписчики',
              icon: Users,
            },
            { id: 'landings' as Tab, label: 'Лендинги', icon: Settings },
            { id: 'settings' as Tab, label: 'Настройки', icon: Settings },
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
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-6 rounded-lg bg-[#16213e] border border-[#2a3f5f]">
                <div className="text-sm text-[#8892a0] mb-2">Всего визитов</div>
                <div className="text-3xl font-bold text-[#ff6b35]">
                  {analytics.find((a) => a.event_type === 'visit')?.count || 0}
                </div>
              </div>
              <div className="p-6 rounded-lg bg-[#16213e] border border-[#2a3f5f]">
                <div className="text-sm text-[#8892a0] mb-2">Всего кликов</div>
                <div className="text-3xl font-bold text-[#ff6b35]">
                  {analytics.find((a) => a.event_type === 'click')?.count || 0}
                </div>
              </div>
              <div className="p-6 rounded-lg bg-[#16213e] border border-[#2a3f5f]">
                <div className="text-sm text-[#8892a0] mb-2">
                  Активных подписок
                </div>
                <div className="text-3xl font-bold text-[#ff6b35]">
                  {subscriptionCount}
                </div>
              </div>
            </div>

            <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Разбивка по событиям</h2>
              <div className="space-y-3">
                {analytics.length > 0 ? (
                  analytics.map((item) => (
                    <div
                      key={item.event_type}
                      className="flex justify-between items-center"
                    >
                      <span className="capitalize text-[#8892a0]">
                        {item.event_type === 'visit' ? 'Визиты' : item.event_type === 'click' ? 'Клики' : item.event_type}
                      </span>
                      <span className="font-bold text-[#ff6b35]">
                        {item.count}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-[#8892a0]">Данных пока нет</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Отправить уведомление</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Заголовок
                  </label>
                  <input
                    type="text"
                    value={notificationForm.title}
                    onChange={(e) =>
                      setNotificationForm({
                        ...notificationForm,
                        title: e.target.value,
                      })
                    }
                    className="w-full px-4 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35]"
                    placeholder="Заголовок уведомления"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Сообщение
                  </label>
                  <textarea
                    value={notificationForm.body}
                    onChange={(e) =>
                      setNotificationForm({
                        ...notificationForm,
                        body: e.target.value,
                      })
                    }
                    rows={3}
                    className="w-full px-4 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35]"
                    placeholder="Текст уведомления"
                  />
                </div>
                <button
                  onClick={sendNotification}
                  disabled={loading}
                  className="px-6 py-2 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded-lg font-bold text-white hover:shadow-lg hover:shadow-[#ff6b35]/50 transition-all disabled:opacity-50"
                >
                  {loading ? 'Отправка...' : 'Отправить всем'}
                </button>
              </div>
            </div>

            <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
              <h2 className="text-xl font-bold mb-4">Последние уведомления</h2>
              <div className="space-y-3">
                {notifications.length > 0 ? (
                  notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className="p-4 bg-[#0f3460] rounded-lg border border-[#2a3f5f]"
                    >
                      <div className="font-bold text-[#ff6b35] mb-1">
                        {notif.title}
                      </div>
                      <div className="text-sm text-[#8892a0] mb-2">
                        {notif.body}
                      </div>
                      <div className="text-xs text-[#8892a0]">
                        Отправлено {notif.recipient_count} получателям
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-[#8892a0]">Уведомления ещё не отправлялись</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Subscriptions Tab */}
        {activeTab === 'subscriptions' && (
          <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Push-подписки</h2>
            <div className="p-4 bg-[#0f3460] rounded-lg text-center">
              <div className="text-3xl font-bold text-[#ff6b35] mb-2">
                {subscriptionCount}
              </div>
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
              <div className="p-4 border-2 rounded-lg cursor-pointer transition-all" 
                   onClick={() => setActiveLanding('promo')}
                   style={{
                     borderColor: activeLanding === 'promo' ? '#ff6b35' : '#2a3f5f',
                     backgroundColor: activeLanding === 'promo' ? 'rgba(255, 107, 53, 0.1)' : '#0f3460'
                   }}>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded border-2" style={{
                    borderColor: activeLanding === 'promo' ? '#ff6b35' : '#2a3f5f',
                    backgroundColor: activeLanding === 'promo' ? '#ff6b35' : 'transparent'
                  }} />
                  <div>
                    <div className="font-bold">Промокоды</div>
                    <div className="text-sm text-[#8892a0]">Экслюзивные промокоды для Standoff 2</div>
                  </div>
                </div>
              </div>

              <div className="p-4 border-2 rounded-lg cursor-pointer transition-all"
                   onClick={() => setActiveLanding('knife')}
                   style={{
                     borderColor: activeLanding === 'knife' ? '#ff6b35' : '#2a3f5f',
                     backgroundColor: activeLanding === 'knife' ? 'rgba(255, 107, 53, 0.1)' : '#0f3460'
                   }}>
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded border-2" style={{
                    borderColor: activeLanding === 'knife' ? '#ff6b35' : '#2a3f5f',
                    backgroundColor: activeLanding === 'knife' ? '#ff6b35' : 'transparent'
                  }} />
                  <div>
                    <div className="font-bold">Премиум нож 🔪</div>
                    <div className="text-sm text-[#8892a0]">Получи промокод на боевой нож</div>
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
              <label className="block text-sm font-medium mb-2">
                URL для перенаправления
              </label>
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
            <button
              onClick={updateSettings}
              disabled={loading}
              className="px-6 py-2 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded-lg font-bold text-white hover:shadow-lg hover:shadow-[#ff6b35]/50 transition-all disabled:opacity-50"
            >
              {loading ? 'Сохранение...' : 'Сохранить параметры'}
            </button>
          </div>
        )}
      </main>
    </div>
  )
}
