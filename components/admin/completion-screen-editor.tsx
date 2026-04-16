'use client'

import { useEffect, useState } from 'react'
import { Save, Trophy, ChevronRight, Loader2, CheckCircle, ImageIcon, Link, Type, AlignLeft, Palette } from 'lucide-react'

interface CompletionScreen {
  id: string
  title: string
  subtitle: string
  button_text: string
  button_url: string
  button_color: string
  footer_text: string
  image_url: string
}

const COLOR_PRESETS = [
  { color: '#ff6b35', label: 'Оранжевый' },
  { color: '#e94560', label: 'Красный' },
  { color: '#22c55e', label: 'Зелёный' },
  { color: '#3b82f6', label: 'Синий' },
  { color: '#a855f7', label: 'Фиолетовый' },
  { color: '#f59e0b', label: 'Золотой' },
]

export default function CompletionScreenEditor() {
  const [form, setForm] = useState<CompletionScreen>({
    id: '',
    title: '',
    subtitle: '',
    button_text: '',
    button_url: '',
    button_color: '#ff6b35',
    footer_text: '',
    image_url: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/completion-screen')
        const data = await res.json()
        if (data?.id) setForm(data)
      } catch {
        // silent
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await fetch('/api/completion-screen', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: form.id,
          title: form.title,
          subtitle: form.subtitle,
          button_text: form.button_text,
          button_url: form.button_url,
          button_color: form.button_color,
          footer_text: form.footer_text,
          image_url: form.image_url || null,
        }),
      })
    } catch {
      // silent
    } finally {
      setSaving(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    }
  }

  const set = (field: keyof CompletionScreen, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#ff6b35] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Финальный экран /sub</h2>
          <p className="text-sm text-[#8892a0] mt-1">Экран который видит пользователь после выполнения всех заданий</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white text-sm transition-all active:scale-95 disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)', boxShadow: '0 8px 20px rgba(255,107,53,0.3)' }}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
          {saving ? 'Сохранение...' : saved ? 'Сохранено!' : 'Сохранить'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="space-y-4">
          {/* Title */}
          <div
            className="rounded-2xl p-5 space-y-3"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Type className="w-4 h-4 text-[#ff6b35]" />
              <span className="text-sm font-semibold text-white">Заголовок</span>
            </div>
            <input
              type="text"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              maxLength={80}
              className="w-full px-4 py-3 rounded-xl bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] text-sm"
              placeholder="Все задания выполнены!"
            />
          </div>

          {/* Subtitle */}
          <div
            className="rounded-2xl p-5 space-y-3"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <AlignLeft className="w-4 h-4 text-[#ff6b35]" />
              <span className="text-sm font-semibold text-white">Описание</span>
            </div>
            <textarea
              value={form.subtitle}
              onChange={(e) => set('subtitle', e.target.value)}
              rows={3}
              maxLength={250}
              className="w-full px-4 py-3 rounded-xl bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] text-sm resize-none"
              placeholder="Описание для пользователя..."
            />
            <p className="text-right text-xs text-[#8892a0]/50">{form.subtitle.length}/250</p>
          </div>

          {/* Button */}
          <div
            className="rounded-2xl p-5 space-y-3"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <Link className="w-4 h-4 text-[#ff6b35]" />
              <span className="text-sm font-semibold text-white">Кнопка</span>
            </div>
            <input
              type="text"
              value={form.button_text}
              onChange={(e) => set('button_text', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] text-sm"
              placeholder="Текст кнопки"
            />
            <input
              type="text"
              value={form.button_url}
              onChange={(e) => set('button_url', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] text-sm font-mono"
              placeholder="https://... или /go"
            />

            {/* Color */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Palette className="w-3.5 h-3.5 text-[#8892a0]" />
                <span className="text-xs text-[#8892a0]">Цвет кнопки</span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {COLOR_PRESETS.map(({ color }) => (
                  <button
                    key={color}
                    onClick={() => set('button_color', color)}
                    className="w-8 h-8 rounded-lg border-2 transition-all"
                    style={{
                      background: color,
                      borderColor: form.button_color === color ? '#ffffff' : 'transparent',
                      transform: form.button_color === color ? 'scale(1.15)' : 'scale(1)',
                    }}
                  />
                ))}
                <input
                  type="color"
                  value={form.button_color}
                  onChange={(e) => set('button_color', e.target.value)}
                  className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                  title="Свой цвет"
                />
              </div>
            </div>
          </div>

          {/* Image */}
          <div
            className="rounded-2xl p-5 space-y-3"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="flex items-center gap-2 mb-1">
              <ImageIcon className="w-4 h-4 text-[#ff6b35]" />
              <span className="text-sm font-semibold text-white">Картинка (необязательно)</span>
            </div>
            <input
              type="text"
              value={form.image_url}
              onChange={(e) => set('image_url', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] text-sm font-mono"
              placeholder="https://... (вместо трофея)"
            />
            {form.image_url && (
              <div className="rounded-xl overflow-hidden h-28 flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.04)' }}>
                <img src={form.image_url} alt="" className="h-full object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
              </div>
            )}
          </div>

          {/* Footer text */}
          <div
            className="rounded-2xl p-5"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Type className="w-4 h-4 text-[#8892a0]" />
              <span className="text-sm font-semibold text-white">Мелкий текст под кнопкой</span>
            </div>
            <input
              type="text"
              value={form.footer_text}
              onChange={(e) => set('footer_text', e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-[#0f3460] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] text-sm"
              placeholder="Предложение действительно 24 часа"
            />
          </div>
        </div>

        {/* Live preview */}
        <div className="lg:sticky lg:top-6">
          <p className="text-xs font-semibold text-[#8892a0] uppercase tracking-wider mb-3">Предпросмотр</p>
          <div
            className="rounded-3xl p-8 text-center relative overflow-hidden"
            style={{
              background: 'radial-gradient(ellipse at top, #0f172a 0%, #0a0e1a 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
              minHeight: 400,
            }}
          >
            {/* Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 rounded-full blur-3xl opacity-20 pointer-events-none" style={{ background: 'radial-gradient(circle, #f59e0b, transparent)' }} />

            <div className="relative z-10">
              {/* Icon */}
              {form.image_url ? (
                <div className="w-24 h-24 mx-auto mb-5 rounded-2xl overflow-hidden">
                  <img src={form.image_url} alt="" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
                </div>
              ) : (
                <div className="relative flex items-center justify-center mb-6">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
                    <Trophy className="w-10 h-10 text-white" />
                  </div>
                </div>
              )}

              {/* Stars */}
              <div className="flex items-center justify-center gap-1 mb-3">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-4 h-4 text-yellow-400 fill-yellow-400" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
                ))}
              </div>

              <h3 className="text-xl font-bold text-white mb-2 text-balance leading-tight">
                {form.title || 'Все задания выполнены!'}
              </h3>
              <p className="text-[#8892a0] text-sm leading-relaxed mb-6">
                {form.subtitle || 'Описание для пользователя...'}
              </p>

              <button
                className="w-full py-3.5 rounded-2xl font-bold text-white text-sm flex items-center justify-center gap-2 pointer-events-none"
                style={{ background: `linear-gradient(135deg, ${form.button_color}, ${form.button_color}cc)` }}
              >
                {form.button_text || 'Кнопка'}
                <ChevronRight className="w-4 h-4" />
              </button>

              {form.footer_text && (
                <p className="text-[#8892a0]/50 text-xs mt-3">{form.footer_text}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
