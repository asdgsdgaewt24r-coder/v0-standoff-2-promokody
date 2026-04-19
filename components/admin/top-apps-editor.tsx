'use client'

/**
 * TopAppsEditor — CRUD for the /gamelend1 landing entries.
 *
 * All fields match the `top_apps` table schema and the admin API
 * whitelist in /api/admin/top-apps/[id]/PATCH. Keep them in sync.
 */

import { useEffect, useState } from 'react'
import { Plus, Trash2, Save, Eye, EyeOff, ArrowUp, ArrowDown, Loader2 } from 'lucide-react'

type TopApp = {
  id: number
  name: string
  category: string
  description: string
  rating: number | string
  downloads: string
  icon_url: string
  // Split store links — one URL each. Either can be empty if the app
  // is published on only one platform; the landing shows only buttons
  // with non-empty URLs.
  google_play_url: string
  app_store_url: string
  platforms: string
  sort_order: number
  is_active: boolean
}

// Empty-draft factory — keeps defaults aligned with DB defaults.
function blank(): Omit<TopApp, 'id'> {
  return {
    name: '',
    category: 'Приложение',
    description: '',
    rating: 4.5,
    downloads: '',
    icon_url: '',
    google_play_url: '',
    app_store_url: '',
    platforms: 'iOS, Android',
    sort_order: 0,
    is_active: true,
  }
}

export default function TopAppsEditor() {
  const [apps, setApps] = useState<TopApp[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<number | 'new' | null>(null)
  const [draft, setDraft] = useState<Omit<TopApp, 'id'>>(blank())
  const [showNewForm, setShowNewForm] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/top-apps')
      const data = await res.json()
      setApps(Array.isArray(data) ? data : [])
    } catch {
      setApps([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const create = async () => {
    if (!draft.name.trim()) {
      alert('Укажите название приложения')
      return
    }
    setSaving('new')
    try {
      const res = await fetch('/api/admin/top-apps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })
      if (!res.ok) throw new Error()
      setDraft(blank())
      setShowNewForm(false)
      await load()
    } catch {
      alert('Ошибка создания записи')
    } finally {
      setSaving(null)
    }
  }

  const patch = async (id: number, body: Partial<TopApp>) => {
    setSaving(id)
    try {
      const res = await fetch(`/api/admin/top-apps/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!res.ok) throw new Error()
      await load()
    } catch {
      alert('Ошибка сохранения')
    } finally {
      setSaving(null)
    }
  }

  const remove = async (id: number) => {
    if (!confirm('Удалить приложение из списка?')) return
    setSaving(id)
    try {
      const res = await fetch(`/api/admin/top-apps/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      await load()
    } catch {
      alert('Ошибка удаления')
    } finally {
      setSaving(null)
    }
  }

  // Move up/down by swapping sort_order with the neighbour. Avoids
  // re-indexing the whole list.
  const move = async (idx: number, dir: -1 | 1) => {
    const sorted = [...apps].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
    const a = sorted[idx]
    const b = sorted[idx + dir]
    if (!a || !b) return
    setSaving(a.id)
    try {
      await Promise.all([
        fetch(`/api/admin/top-apps/${a.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sort_order: b.sort_order }),
        }),
        fetch(`/api/admin/top-apps/${b.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sort_order: a.sort_order }),
        }),
      ])
      await load()
    } catch {
      alert('Ошибка изменения порядка')
    } finally {
      setSaving(null)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 text-[#8892a0]">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    )
  }

  const sorted = [...apps].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Топ приложений</h2>
          <p className="text-sm text-[#8892a0] mt-1">
            Лендинг /gamelend1 · для прохождения модерации Яндекс.Директа
          </p>
        </div>
        <button
          onClick={() => setShowNewForm(v => !v)}
          className="flex items-center gap-2 px-4 py-2 bg-[#ff6b35] rounded-lg font-medium text-white hover:bg-[#e85a2a] transition"
        >
          <Plus className="w-4 h-4" />
          Добавить
        </button>
      </div>

      {/* New draft form */}
      {showNewForm && (
        <div className="bg-[#16213e] border-2 border-[#ff6b35] rounded-lg p-5 space-y-3">
          <h3 className="font-semibold text-white">Новое приложение</h3>
          <AppFields value={draft} onChange={setDraft} />
          <div className="flex gap-2">
            <button
              onClick={create}
              disabled={saving === 'new'}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 rounded-lg font-medium text-white hover:bg-green-700 transition disabled:opacity-50"
            >
              {saving === 'new' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              Создать
            </button>
            <button
              onClick={() => {
                setDraft(blank())
                setShowNewForm(false)
              }}
              className="px-4 py-2 text-[#8892a0] hover:text-white transition"
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      {/* Entries list */}
      {sorted.length === 0 ? (
        <div className="text-center py-12 text-[#8892a0]">Список пуст. Добавьте первое приложение.</div>
      ) : (
        <div className="space-y-3">
          {sorted.map((app, idx) => (
            <AppCard
              key={app.id}
              app={app}
              saving={saving === app.id}
              canMoveUp={idx > 0}
              canMoveDown={idx < sorted.length - 1}
              onSave={body => patch(app.id, body)}
              onDelete={() => remove(app.id)}
              onMoveUp={() => move(idx, -1)}
              onMoveDown={() => move(idx, 1)}
              onToggleActive={() => patch(app.id, { is_active: !app.is_active })}
            />
          ))}
        </div>
      )}
    </div>
  )
}

/** Shared form fields used by both create and edit modes. */
function AppFields({
  value,
  onChange,
}: {
  value: Omit<TopApp, 'id'>
  onChange: (v: Omit<TopApp, 'id'>) => void
}) {
  const set = <K extends keyof Omit<TopApp, 'id'>>(k: K, v: Omit<TopApp, 'id'>[K]) =>
    onChange({ ...value, [k]: v })

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      <Field label="Название">
        <input
          type="text"
          value={value.name}
          onChange={e => set('name', e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white"
          placeholder="Telegram"
        />
      </Field>
      <Field label="Категория">
        <input
          type="text"
          value={value.category}
          onChange={e => set('category', e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white"
          placeholder="Мессенджеры"
        />
      </Field>
      <Field label="Описание" full>
        <textarea
          value={value.description}
          onChange={e => set('description', e.target.value)}
          rows={2}
          className="w-full px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white resize-none"
          placeholder="Короткое описание приложения"
        />
      </Field>
      <Field label="Рейтинг (0-5)">
        <input
          type="number"
          step="0.1"
          min="0"
          max="5"
          value={value.rating}
          onChange={e => set('rating', e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white"
        />
      </Field>
      <Field label="Загрузки">
        <input
          type="text"
          value={value.downloads}
          onChange={e => set('downloads', e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white"
          placeholder="100M+"
        />
      </Field>
      <Field label="Платформы">
        <input
          type="text"
          value={value.platforms}
          onChange={e => set('platforms', e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white"
          placeholder="iOS, Android"
        />
      </Field>
      <Field label="Порядок">
        <input
          type="number"
          value={value.sort_order}
          onChange={e => set('sort_order', Number(e.target.value) || 0)}
          className="w-full px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white"
        />
      </Field>
      <Field label="URL иконки" full>
        <input
          type="url"
          value={value.icon_url}
          onChange={e => set('icon_url', e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white"
          placeholder="https://..."
        />
      </Field>
      <Field label="URL в Google Play" full>
        <input
          type="url"
          value={value.google_play_url}
          onChange={e => set('google_play_url', e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white"
          placeholder="https://play.google.com/store/apps/details?id=..."
        />
      </Field>
      <Field label="URL в App Store" full>
        <input
          type="url"
          value={value.app_store_url}
          onChange={e => set('app_store_url', e.target.value)}
          className="w-full px-3 py-2 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white"
          placeholder="https://apps.apple.com/ru/app/..."
        />
      </Field>
    </div>
  )
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? 'md:col-span-2' : ''}>
      <label className="block text-xs font-medium text-[#8892a0] mb-1">{label}</label>
      {children}
    </div>
  )
}

/** Collapsed row + expandable editor for a single entry. */
function AppCard({
  app,
  saving,
  canMoveUp,
  canMoveDown,
  onSave,
  onDelete,
  onMoveUp,
  onMoveDown,
  onToggleActive,
}: {
  app: TopApp
  saving: boolean
  canMoveUp: boolean
  canMoveDown: boolean
  onSave: (body: Partial<TopApp>) => void
  onDelete: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  onToggleActive: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const [edit, setEdit] = useState<Omit<TopApp, 'id'>>({
    name: app.name,
    category: app.category,
    description: app.description,
    rating: app.rating,
    downloads: app.downloads,
    icon_url: app.icon_url,
    google_play_url: app.google_play_url,
    app_store_url: app.app_store_url,
    platforms: app.platforms,
    sort_order: app.sort_order,
    is_active: app.is_active,
  })

  return (
    <div
      className="bg-[#16213e] border rounded-lg transition"
      style={{ borderColor: app.is_active ? '#2a3f5f' : '#4a2a2a', opacity: app.is_active ? 1 : 0.6 }}
    >
      <div className="p-4 flex items-center gap-3">
        <div className="flex flex-col gap-1">
          <button
            onClick={onMoveUp}
            disabled={!canMoveUp || saving}
            className="text-[#8892a0] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Выше"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <button
            onClick={onMoveDown}
            disabled={!canMoveDown || saving}
            className="text-[#8892a0] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Ниже"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-white truncate">{app.name || '(без названия)'}</div>
          <div className="text-xs text-[#8892a0] truncate">
            {app.category} · {String(app.rating)}★ · порядок {app.sort_order}
          </div>
        </div>
        <button
          onClick={onToggleActive}
          disabled={saving}
          className="p-2 text-[#8892a0] hover:text-white transition"
          title={app.is_active ? 'Скрыть' : 'Показать'}
        >
          {app.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
        </button>
        <button
          onClick={() => setExpanded(v => !v)}
          className="px-3 py-1.5 rounded-lg bg-[#0f3460] text-white text-sm hover:bg-[#1a4480] transition"
        >
          {expanded ? 'Скрыть' : 'Редактировать'}
        </button>
        <button
          onClick={onDelete}
          disabled={saving}
          className="p-2 text-red-400 hover:text-red-300 transition"
          aria-label="Удалить"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      {expanded && (
        <div className="p-4 border-t border-[#2a3f5f] space-y-3">
          <AppFields value={edit} onChange={setEdit} />
          <button
            onClick={() => onSave(edit)}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 rounded-lg font-medium text-white hover:bg-green-700 transition disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Сохранить
          </button>
        </div>
      )}
    </div>
  )
}
