'use client'

import { useEffect, useState } from 'react'
import { Save, Loader2, Check, ExternalLink, Gamepad2 } from 'lucide-react'

// Admin editor for the HRC (Hard Rank Club) Standoff 2 landing.
// Loads the single row from /api/hrc-settings (public GET), pushes
// edits via PATCH (admin-guarded). Mirrors the layout used by the
// completion-screen editor so the admin UI stays visually consistent.

interface HrcSettings {
  badge_text: string
  title_line_1: string
  title_line_2: string
  subtitle: string
  cta_text: string
  cta_url: string
  cta_note: string
  stat_1_value: string
  stat_1_label: string
  stat_2_value: string
  stat_2_label: string
  stat_3_value: string
  stat_3_label: string
  stat_4_value: string
  stat_4_label: string
  feature_1_title: string
  feature_1_desc: string
  feature_2_title: string
  feature_2_desc: string
  feature_3_title: string
  feature_3_desc: string
  feature_4_title: string
  feature_4_desc: string
  bottom_title: string
  bottom_subtitle: string
  bottom_cta_text: string
  bottom_cta_url: string
}

const EMPTY: HrcSettings = {
  badge_text: '',
  title_line_1: '',
  title_line_2: '',
  subtitle: '',
  cta_text: '',
  cta_url: '',
  cta_note: '',
  stat_1_value: '',
  stat_1_label: '',
  stat_2_value: '',
  stat_2_label: '',
  stat_3_value: '',
  stat_3_label: '',
  stat_4_value: '',
  stat_4_label: '',
  feature_1_title: '',
  feature_1_desc: '',
  feature_2_title: '',
  feature_2_desc: '',
  feature_3_title: '',
  feature_3_desc: '',
  feature_4_title: '',
  feature_4_desc: '',
  bottom_title: '',
  bottom_subtitle: '',
  bottom_cta_text: '',
  bottom_cta_url: '',
}

// Consistent dark-admin styling (same palette as the rest of the admin).
const INPUT_CLS =
  'w-full px-3 py-2 rounded-lg bg-[#0a1628] border border-[#2a3f5f] text-white placeholder:text-[#64748b] focus:border-[#ff6b35] focus:outline-none transition-colors text-sm'
const LABEL_CLS = 'block text-xs font-medium text-[#8892a0] mb-1.5'
const SECTION_TITLE_CLS = 'text-sm font-bold uppercase tracking-wider text-[#ff6b35] mb-4'

export default function HrcEditor() {
  const [form, setForm] = useState<HrcSettings>(EMPTY)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/hrc-settings', { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        if (data && typeof data === 'object') {
          // Guard: only override fields actually present in the response
          // so a fresh install with missing columns still renders.
          const next = { ...EMPTY } as HrcSettings
          for (const k of Object.keys(EMPTY) as (keyof HrcSettings)[]) {
            if (typeof data[k] === 'string') next[k] = data[k]
          }
          setForm(next)
        }
      } catch {
        // silent
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const set = (field: keyof HrcSettings, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }))

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/hrc-settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setSaved(true)
        setTimeout(() => setSaved(false), 2500)
      }
    } catch {
      // silent
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-[#ff6b35] animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header + primary actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-[#ff6b35]" />
            HRC — Standoff 2
          </h2>
          <p className="text-sm text-[#8892a0] mt-1">
            Тексты и ссылки лендинга Hard Rank Club. Видно на /hrc и при active_landing = hrc.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/hrc"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#2a3f5f] text-[#8892a0] hover:text-white hover:border-[#8892a0] transition-colors text-sm"
          >
            <ExternalLink className="w-4 h-4" />
            Открыть /hrc
          </a>
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#ff6b35] text-white font-bold hover:bg-[#e55a28] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : saved ? (
              <Check className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saved ? 'Сохранено' : saving ? 'Сохранение…' : 'Сохранить'}
          </button>
        </div>
      </div>

      {/* Hero section */}
      <section className="p-5 rounded-xl bg-[#0f3460] border border-[#2a3f5f]">
        <h3 className={SECTION_TITLE_CLS}>Главный экран</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={LABEL_CLS}>Бейдж над заголовком</label>
            <input className={INPUT_CLS} value={form.badge_text} onChange={(e) => set('badge_text', e.target.value)} />
          </div>
          <div>
            <label className={LABEL_CLS}>Подпись под кнопкой</label>
            <input className={INPUT_CLS} value={form.cta_note} onChange={(e) => set('cta_note', e.target.value)} />
          </div>
          <div>
            <label className={LABEL_CLS}>Заголовок — строка 1 (заливка)</label>
            <input className={INPUT_CLS} value={form.title_line_1} onChange={(e) => set('title_line_1', e.target.value)} />
          </div>
          <div>
            <label className={LABEL_CLS}>Заголовок — строка 2 (контур)</label>
            <input className={INPUT_CLS} value={form.title_line_2} onChange={(e) => set('title_line_2', e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Подзаголовок</label>
            <textarea
              rows={2}
              className={INPUT_CLS + ' resize-none'}
              value={form.subtitle}
              onChange={(e) => set('subtitle', e.target.value)}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Текст главной кнопки</label>
            <input className={INPUT_CLS} value={form.cta_text} onChange={(e) => set('cta_text', e.target.value)} />
          </div>
          <div>
            <label className={LABEL_CLS}>URL главной кнопки</label>
            <input
              className={INPUT_CLS}
              value={form.cta_url}
              onChange={(e) => set('cta_url', e.target.value)}
              placeholder="https://t.me/…"
            />
          </div>
        </div>
      </section>

      {/* Stats section */}
      <section className="p-5 rounded-xl bg-[#0f3460] border border-[#2a3f5f]">
        <h3 className={SECTION_TITLE_CLS}>Статистика (4 блока)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => {
            const valueKey = `stat_${n}_value` as keyof HrcSettings
            const labelKey = `stat_${n}_label` as keyof HrcSettings
            return (
              <div key={n} className="p-4 rounded-lg bg-[#0a1628] border border-[#1e2d47]">
                <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#ff6b35] mb-3">
                  Блок {n}
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={LABEL_CLS}>Число / значение</label>
                    <input className={INPUT_CLS} value={form[valueKey]} onChange={(e) => set(valueKey, e.target.value)} />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Подпись</label>
                    <input className={INPUT_CLS} value={form[labelKey]} onChange={(e) => set(labelKey, e.target.value)} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Features section */}
      <section className="p-5 rounded-xl bg-[#0f3460] border border-[#2a3f5f]">
        <h3 className={SECTION_TITLE_CLS}>Преимущества (4 карточки)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((n) => {
            const titleKey = `feature_${n}_title` as keyof HrcSettings
            const descKey = `feature_${n}_desc` as keyof HrcSettings
            return (
              <div key={n} className="p-4 rounded-lg bg-[#0a1628] border border-[#1e2d47]">
                <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#ff6b35] mb-3">
                  Карточка {n}
                </div>
                <div className="space-y-3">
                  <div>
                    <label className={LABEL_CLS}>Заголовок</label>
                    <input className={INPUT_CLS} value={form[titleKey]} onChange={(e) => set(titleKey, e.target.value)} />
                  </div>
                  <div>
                    <label className={LABEL_CLS}>Описание</label>
                    <textarea
                      rows={2}
                      className={INPUT_CLS + ' resize-none'}
                      value={form[descKey]}
                      onChange={(e) => set(descKey, e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Bottom CTA section */}
      <section className="p-5 rounded-xl bg-[#0f3460] border border-[#2a3f5f]">
        <h3 className={SECTION_TITLE_CLS}>Нижний блок</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Заголовок</label>
            <input className={INPUT_CLS} value={form.bottom_title} onChange={(e) => set('bottom_title', e.target.value)} />
          </div>
          <div className="md:col-span-2">
            <label className={LABEL_CLS}>Подзаголовок</label>
            <textarea
              rows={2}
              className={INPUT_CLS + ' resize-none'}
              value={form.bottom_subtitle}
              onChange={(e) => set('bottom_subtitle', e.target.value)}
            />
          </div>
          <div>
            <label className={LABEL_CLS}>Текст кнопки</label>
            <input className={INPUT_CLS} value={form.bottom_cta_text} onChange={(e) => set('bottom_cta_text', e.target.value)} />
          </div>
          <div>
            <label className={LABEL_CLS}>URL кнопки</label>
            <input
              className={INPUT_CLS}
              value={form.bottom_cta_url}
              onChange={(e) => set('bottom_cta_url', e.target.value)}
              placeholder="https://t.me/…"
            />
          </div>
        </div>
      </section>

      {/* Bottom save bar (duplicated for long forms) */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#ff6b35] text-white font-bold hover:bg-[#e55a28] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : saved ? (
            <Check className="w-4 h-4" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saved ? 'Сохранено' : saving ? 'Сохранение…' : 'Сохранить изменения'}
        </button>
      </div>
    </div>
  )
}
