'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminSetupPage() {
  const router = useRouter()
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Пароли не совпадают')
      return
    }

    if (password.length < 6) {
      setError('Пароль должен быть минимум 6 символов')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Ошибка настройки')
        return
      }

      setSuccess(true)
      setTimeout(() => {
        router.push('/admin')
      }, 2000)
    } catch (err) {
      console.error('[v0] Setup error:', err)
      setError('Ошибка подключения к серверу')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#16213e] to-[#0a0e27] text-white flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-2">Пароль установлен!</h1>
          <p className="text-[#8892a0]">Перенаправление на страницу входа...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#16213e] to-[#0a0e27] text-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-8">
          <h1 className="text-3xl font-bold mb-2 text-center text-[#ff6b35]">
            Настройка администратора
          </h1>
          <p className="text-center text-[#8892a0] mb-6">
            Установите пароль для входа в админ-панель
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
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
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Новый пароль
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35]"
                placeholder="Минимум 6 символов"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Подтвердите пароль
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35]"
                placeholder="Повторите пароль"
              />
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-red-500/20 border border-red-500/50 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded-lg font-bold text-white hover:shadow-lg hover:shadow-[#ff6b35]/50 transition-all disabled:opacity-50"
            >
              {loading ? 'Сохранение...' : 'Установить пароль'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
