'use client'

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  Send, Bell, Image, Link, Plus, Trash2, Eye, EyeOff,
  ExternalLink, Users, Clock, CheckCircle, AlertCircle, ChevronDown, ChevronUp
} from 'lucide-react'

interface NotifForm {
  title: string
  body: string
  image_url: string
  action_url: string
  btn1_label: string
  btn1_url: string
  btn2_label: string
  btn2_url: string
}

interface PastNotif {
  id: string
  title: string
  body: string
  image_url: string | null
  action_url: string | null
  btn1_label: string | null
  btn2_label: string | null
  recipient_count: number
  sent_at: string
  status: string | null
}

const EMPTY_FORM: NotifForm = {
  title: '',
  body: '',
  image_url: '',
  action_url: '',
  btn1_label: '',
  btn1_url: '',
  btn2_label: '',
  btn2_url: '',
}

export default function PushSender() {
  const [form, setForm] = useState<NotifForm>(EMPTY_FORM)
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null)
  const [history, setHistory] = useState<PastNotif[]>([])
  const [subCount, setSubCount] = useState(0)
  const [previewOpen, setPreviewOpen] = useState(true)
  const [showBtn2, setShowBtn2] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(true)

  const supabase = useMemo(() => createClient(), [])

  useEffect(() => {
    fetchHistory()
    fetchSubCount()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supabase])

  const fetchSubCount = async () => {
    const { count } = await supabase.from('push_subscriptions').select('*', { count: 'exact', head: true })
    setSubCount(count ?? 0)
  }

  const fetchHistory = async () => {
    setHistoryLoading(true)
    try {
      const { data, error } = await supabase
        .from('push_notifications')
        .select('id, title, body, image_url, action_url, btn1_label, btn2_label, recipient_count, sent_at, status')
        .order('sent_at', { ascending: false })
        .limit(10)
      if (!error) setHistory(data ?? [])
    } catch {
      // таблица может не существовать
    } finally {
      setHistoryLoading(false)
    }
  }

  const set = (field: keyof NotifForm, val: string) =>
    setForm((prev) => ({ ...prev, [field]: val }))

  const handleSend = async () => {
    if (!form.title.trim() || !form.body.trim()) return
    setSending(true)
    setResult(null)
    try {
      const res = await fetch('/api/push/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          body: form.body,
          image_url: form.image_url || null,
          action_url: form.action_url || null,
          btn1_label: form.btn1_label || null,
          btn1_url: form.btn1_url || null,
          btn2_label: showBtn2 && form.btn2_label ? form.btn2_label : null,
          btn2_url: showBtn2 && form.btn2_url ? form.btn2_url : null,
        }),
      })
      const json = await res.json()
      if (res.ok) {
        setResult({ ok: true, message: `Отправлено ${json.sent} из ${json.total} подписчиков` })
        setForm(EMPTY_FORM)
        setShowBtn2(false)
        fetchHistory()
      } else {
        setResult({ ok: false, message: json.error ?? 'Ошибка отправки' })
      }
    } catch {
      setResult({ ok: false, message: 'Сетевая ошибка. Попробуй ещё раз.' })
    } finally {
      setSending(false)
    }
  }

  const [testing, setTesting] = useState(false)

  const handleSendTest = async () => {
    if (!form.title.trim() || !form.body.trim()) return
    setTesting(true)
    setResult(null)
    try {
      const res = await fetch('/api/push/send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          body: form.body,
          image_url: form.image_url || null,
          action_url: form.action_url || null,
          btn1_label: form.btn1_label || null,
          btn1_url: form.btn1_url || null,
          btn2_label: showBtn2 && form.btn2_label ? form.btn2_label : null,
          btn2_url: showBtn2 && form.btn2_url ? form.btn2_url : null,
        }),
      })
      const json = await res.json()
      if (res.ok) {
        setResult({ ok: true, message: 'Тест отправлен — проверь своё устройство' })
      } else {
        setResult({ ok: false, message: json.error ?? 'Ошибка теста' })
      }
    } catch {
      setResult({ ok: false, message: 'Сетевая ошибка' })
    } finally {
      setTesting(false)
    }
  }

  const canSend = !!(form.title.trim() && form.body.trim())
  const isSendDisabled = !canSend || sending || testing
  const isTestDisabled = !canSend || testing || sending

  return (
    <div className="space-y-6">
      {/* Stat bar */}
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-2xl p-5 flex items-center gap-4"
          style={{ background: 'linear-gradient(135deg, rgba(255,107,53,0.12), rgba(233,69,96,0.08))', border: '1px solid rgba(255,107,53,0.2)' }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(255,107,53,0.2)' }}>
            <Users className="w-5 h-5 text-[#ff6b35]" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{subCount}</p>
            <p className="text-xs text-[#8892a0]">Активных подписчиков</p>
          </div>
        </div>
        <div className="rounded-2xl p-5 flex items-center gap-4"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(255,255,255,0.06)' }}>
            <Bell className="w-5 h-5 text-[#8892a0]" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white">{history.length}</p>
            <p className="text-xs text-[#8892a0]">Отправленных рассылок</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Form */}
        <div className="rounded-2xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          {/* Header */}
          <div className="px-6 py-4 flex items-center gap-3"
            style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}>
              <Send className="w-4 h-4 text-white" />
            </div>
            <h2 className="font-bold text-white">Новая рассылка</h2>
          </div>

          <div className="p-6 space-y-4">
            {/* Title */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#8892a0] mb-2 uppercase tracking-wide">
                <Bell className="w-3.5 h-3.5" /> Заголовок *
              </label>
              <input
                value={form.title}
                onChange={(e) => set('title', e.target.value)}
                maxLength={80}
                placeholder="Новый промокод в Standoff 2!"
                className="w-full px-4 py-3 rounded-xl text-white placeholder-[#8892a0]/50 text-sm focus:outline-none transition-colors"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#ff6b35'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
              <p className="text-right text-xs text-[#8892a0]/50 mt-1">{form.title.length}/80</p>
            </div>

            {/* Body */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#8892a0] mb-2 uppercase tracking-wide">
                Текст сообщения *
              </label>
              <textarea
                value={form.body}
                onChange={(e) => set('body', e.target.value)}
                maxLength={200}
                rows={3}
                placeholder="Используй промокод STANDOFF2024 и получи нож бесплатно!"
                className="w-full px-4 py-3 rounded-xl text-white placeholder-[#8892a0]/50 text-sm focus:outline-none resize-none transition-colors"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#ff6b35'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
              <p className="text-right text-xs text-[#8892a0]/50 mt-1">{form.body.length}/200</p>
            </div>

            {/* Image URL */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#8892a0] mb-2 uppercase tracking-wide">
                <Image className="w-3.5 h-3.5" /> Картинка (URL)
              </label>
              <input
                value={form.image_url}
                onChange={(e) => set('image_url', e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full px-4 py-3 rounded-xl text-white placeholder-[#8892a0]/50 text-sm font-mono focus:outline-none transition-colors"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#ff6b35'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
              {form.image_url && (
                <div className="mt-2 rounded-xl overflow-hidden h-28"
                  style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
                  <img
                    src={form.image_url}
                    alt="preview"
                    className="w-full h-full object-cover"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                </div>
              )}
            </div>

            {/* Action URL */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#8892a0] mb-2 uppercase tracking-wide">
                <Link className="w-3.5 h-3.5" /> Ссылка при нажатии
              </label>
              <input
                value={form.action_url}
                onChange={(e) => set('action_url', e.target.value)}
                placeholder="https://t.me/standoff2codes"
                className="w-full px-4 py-3 rounded-xl text-white placeholder-[#8892a0]/50 text-sm font-mono focus:outline-none transition-colors"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                onFocus={(e) => e.currentTarget.style.borderColor = '#ff6b35'}
                onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
              />
            </div>

            {/* Action Buttons */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-[#8892a0] mb-3 uppercase tracking-wide">
                Кнопки действий
              </label>
              {/* Button 1 */}
              <div className="rounded-xl p-3 mb-2 space-y-2"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs text-[#8892a0] font-medium">Кнопка 1</p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={form.btn1_label}
                    onChange={(e) => set('btn1_label', e.target.value)}
                    placeholder="Текст кнопки"
                    className="px-3 py-2 rounded-lg text-white placeholder-[#8892a0]/50 text-xs focus:outline-none"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                  />
                  <input
                    value={form.btn1_url}
                    onChange={(e) => set('btn1_url', e.target.value)}
                    placeholder="URL"
                    className="px-3 py-2 rounded-lg text-white placeholder-[#8892a0]/50 text-xs font-mono focus:outline-none"
                    style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                  />
                </div>
              </div>

              {/* Button 2 toggle */}
              {!showBtn2 ? (
                <button
                  onClick={() => setShowBtn2(true)}
                  className="flex items-center gap-2 text-xs text-[#8892a0] hover:text-white transition-colors px-3 py-2 rounded-lg"
                  style={{ border: '1px dashed rgba(255,255,255,0.15)' }}
                >
                  <Plus className="w-3.5 h-3.5" /> Добавить вторую кнопку
                </button>
              ) : (
                <div className="rounded-xl p-3 space-y-2"
                  style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#8892a0] font-medium">Кнопка 2</p>
                    <button onClick={() => { setShowBtn2(false); set('btn2_label', ''); set('btn2_url', '') }}>
                      <Trash2 className="w-3.5 h-3.5 text-[#8892a0] hover:text-red-400 transition-colors" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={form.btn2_label}
                      onChange={(e) => set('btn2_label', e.target.value)}
                      placeholder="Текст кнопки"
                      className="px-3 py-2 rounded-lg text-white placeholder-[#8892a0]/50 text-xs focus:outline-none"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                    />
                    <input
                      value={form.btn2_url}
                      onChange={(e) => set('btn2_url', e.target.value)}
                      placeholder="URL"
                      className="px-3 py-2 rounded-lg text-white placeholder-[#8892a0]/50 text-xs font-mono focus:outline-none"
                      style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Result */}
            {result && (
              <div className="flex items-start gap-3 rounded-xl px-4 py-3"
                style={{
                  background: result.ok ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                  border: `1px solid ${result.ok ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)'}`,
                }}>
                {result.ok
                  ? <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                  : <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                }
                <p className="text-sm" style={{ color: result.ok ? '#4ade80' : '#f87171' }}>{result.message}</p>
              </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3">
              {/* Test button */}
              <button
                onClick={handleSendTest}
                disabled={isTestDisabled}
                className="flex-shrink-0 px-5 py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: '#a0aec0' }}
                title="Отправить тест только на последнее устройство"
              >
                {testing ? (
                  <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                ) : (
                  <Bell className="w-4 h-4" />
                )}
                Тест
              </button>

              {/* Send all button */}
              <button
                onClick={handleSend}
                disabled={isSendDisabled}
                className="flex-1 py-4 rounded-2xl font-bold text-white text-sm flex items-center justify-center gap-2 transition-all disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
                style={{ background: !isSendDisabled ? 'linear-gradient(135deg, #ff6b35, #e94560)' : 'rgba(255,255,255,0.06)', boxShadow: !isSendDisabled ? '0 8px 24px rgba(255,107,53,0.35)' : 'none' }}
              >
                {sending ? (
                  <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Отправка...</>
                ) : (
                  <><Send className="w-4 h-4" /> Отправить {subCount > 0 ? `${subCount} подписчикам` : 'всем'}</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-4">
          <div className="rounded-2xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <button
              onClick={() => setPreviewOpen(!previewOpen)}
              className="w-full px-6 py-4 flex items-center justify-between"
              style={{ borderBottom: previewOpen ? '1px solid rgba(255,255,255,0.06)' : 'none' }}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <Eye className="w-4 h-4 text-[#8892a0]" />
                </div>
                <h3 className="font-bold text-white text-sm">Предпросмотр</h3>
              </div>
              {previewOpen ? <ChevronUp className="w-4 h-4 text-[#8892a0]" /> : <ChevronDown className="w-4 h-4 text-[#8892a0]" />}
            </button>

            {previewOpen && (
              <div className="p-6">
                {/* Chrome-style notification mock */}
                <div className="rounded-2xl overflow-hidden max-w-sm"
                  style={{ background: '#2d2d2d', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
                  {/* Chrome header */}
                  <div className="flex items-center gap-2 px-4 py-2.5"
                    style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                    <div className="w-4 h-4 rounded-sm"
                      style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }} />
                    <span className="text-xs text-[#aaaaaa]">promokody.vercel.app</span>
                    <span className="text-xs text-[#666] ml-auto">сейчас</span>
                  </div>

                  {/* Content */}
                  <div className="flex gap-3 p-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-sm leading-tight mb-1 truncate">
                        {form.title || 'Заголовок уведомления'}
                      </p>
                      <p className="text-xs text-[#aaaaaa] leading-relaxed line-clamp-2">
                        {form.body || 'Текст вашего уведомления появится здесь'}
                      </p>
                    </div>
                    {/* Icon */}
                    <div className="w-12 h-12 rounded-xl flex-shrink-0 flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}>
                      <Bell className="w-5 h-5 text-white" />
                    </div>
                  </div>

                  {/* Image */}
                  {form.image_url && (
                    <div className="mx-4 mb-3 rounded-xl overflow-hidden h-32">
                      <img
                        src={form.image_url}
                        alt="notification"
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                      />
                    </div>
                  )}

                  {/* Buttons */}
                  {(form.btn1_label || (showBtn2 && form.btn2_label)) && (
                    <div className="flex gap-1 px-4 pb-4">
                      {form.btn1_label && (
                        <div className="flex-1 text-center py-2 rounded-lg text-xs font-medium text-white"
                          style={{ background: 'rgba(255,255,255,0.1)' }}>
                          {form.btn1_label}
                        </div>
                      )}
                      {showBtn2 && form.btn2_label && (
                        <div className="flex-1 text-center py-2 rounded-lg text-xs font-medium text-[#8892a0]"
                          style={{ background: 'rgba(255,255,255,0.06)' }}>
                          {form.btn2_label}
                        </div>
                      )}
                    </div>
                  )}
                </div>
                <p className="text-xs text-[#8892a0]/50 mt-3 text-center">Примерный вид в Chrome / Android</p>
              </div>
            )}
          </div>

          {/* History */}
          <div className="rounded-2xl overflow-hidden"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div className="px-6 py-4 flex items-center gap-3"
              style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.06)' }}>
                <Clock className="w-4 h-4 text-[#8892a0]" />
              </div>
              <h3 className="font-bold text-white text-sm">История рассылок</h3>
            </div>
            <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
              {historyLoading ? (
                <div className="px-6 py-8 text-center">
                  <div className="w-6 h-6 rounded-full border-2 border-[#ff6b35]/30 border-t-[#ff6b35] animate-spin mx-auto" />
                </div>
              ) : history.length === 0 ? (
                <div className="px-6 py-8 text-center text-[#8892a0] text-sm">
                  Рассылок ещё не было
                </div>
              ) : (
                history.map((n) => (
                  <div key={n.id} className="px-5 py-4 flex items-start gap-3">
                    {n.image_url ? (
                      <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0">
                        <img src={n.image_url} alt="" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center"
                        style={{ background: 'rgba(255,107,53,0.15)' }}>
                        <Bell className="w-4 h-4 text-[#ff6b35]" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-sm truncate">{n.title}</p>
                      <p className="text-xs text-[#8892a0] truncate mt-0.5">{n.body}</p>
                      <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                        <span className="text-xs text-[#8892a0]/60 flex items-center gap-1">
                          <Users className="w-3 h-3" /> {n.recipient_count ?? 0}
                        </span>
                        {n.btn1_label && (
                          <span className="text-xs px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(255,255,255,0.06)', color: '#8892a0' }}>
                            {n.btn1_label}
                          </span>
                        )}
                        {n.btn2_label && (
                          <span className="text-xs px-2 py-0.5 rounded-full"
                            style={{ background: 'rgba(255,255,255,0.06)', color: '#8892a0' }}>
                            {n.btn2_label}
                          </span>
                        )}
                        <span className="text-xs text-[#8892a0]/40 ml-auto">
                          {new Date(n.sent_at).toLocaleDateString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
