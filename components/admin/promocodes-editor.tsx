'use client'

import { useEffect, useState } from 'react'
import {
  Plus, Trash2, ChevronDown, ChevronUp, Save, Tag, Folder,
  ArrowUp, ArrowDown, Eye, EyeOff,
} from 'lucide-react'

// Shape MUST match what /api/admin/promo-categories returns AND
// what migration 018 creates. Fields outside this set are silently
// dropped by the PATCH whitelist in the API route.
interface Category {
  id: number
  slug: string
  name: string
  icon: string | null      // nullable in DB — handled via ?? '' in inputs
  sort_order: number
  is_active: boolean
}

// Shape MUST match promo_codes table + /api/admin/promo-codes route.
// If you add a field here, also update the API whitelist AND migration.
interface PromoCode {
  id: number
  category_id: number | null
  service_name: string
  service_description: string | null
  code: string | null
  discount: string | null
  partner_url: string | null
  expires_at: string | null
  sort_order: number
  is_active: boolean
}

type SaveKey = string | null

export default function PromocodesEditor() {
  const [categories, setCategories] = useState<Category[]>([])
  const [codes, setCodes] = useState<PromoCode[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<SaveKey>(null)
  const [expandedCat, setExpandedCat] = useState<number | null>(null)

  async function load() {
    setLoading(true)
    try {
      const [catsRes, codesRes] = await Promise.all([
        fetch('/api/admin/promo-categories').then(r => r.json()),
        fetch('/api/admin/promo-codes').then(r => r.json()),
      ])
      setCategories(Array.isArray(catsRes) ? catsRes : [])
      setCodes(Array.isArray(codesRes) ? codesRes : [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  // ————— Categories —————

  async function addCategory() {
    setSaving('new-cat')
    try {
      // Slug must be unique (DB constraint) and match /[a-z0-9-]+/.
      // We generate a timestamp-based slug so the admin can rename
      // later without worrying about collisions on first create.
      const slug = `cat-${Date.now()}`
      const res = await fetch('/api/admin/promo-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          name: 'Новая категория',
          icon: '🏷️',
          sort_order: categories.length * 10,
        }),
      })
      if (res.ok) {
        const created: Category = await res.json()
        setCategories(prev => [...prev, created])
        setExpandedCat(created.id)
      }
    } finally { setSaving(null) }
  }

  async function updateCategory(id: number, patch: Partial<Category>) {
    setSaving(`cat-${id}`)
    setCategories(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c))
    try {
      await fetch(`/api/admin/promo-categories/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
    } finally { setSaving(null) }
  }

  async function deleteCategory(id: number) {
    // DB uses ON DELETE SET NULL for promo_codes.category_id — so codes
    // become uncategorized, not deleted. Warn the admin accordingly.
    if (!confirm('Удалить категорию? Промокоды внутри станут без категории, но не удалятся.')) return
    setSaving(`cat-${id}`)
    try {
      await fetch(`/api/admin/promo-categories/${id}`, { method: 'DELETE' })
      setCategories(prev => prev.filter(c => c.id !== id))
      setCodes(prev => prev.map(code =>
        code.category_id === id ? { ...code, category_id: null } : code
      ))
    } finally { setSaving(null) }
  }

  async function moveCategory(index: number, dir: -1 | 1) {
    const target = index + dir
    if (target < 0 || target >= categories.length) return
    const next = [...categories]
    ;[next[index], next[target]] = [next[target], next[index]]
    setCategories(next)
    await Promise.all([
      updateCategory(next[index].id, { sort_order: index * 10 }),
      updateCategory(next[target].id, { sort_order: target * 10 }),
    ])
  }

  // ————— Codes —————

  async function addCode(categoryId: number) {
    setSaving(`new-code-${categoryId}`)
    try {
      const codesInCat = codes.filter(c => c.category_id === categoryId)
      const res = await fetch('/api/admin/promo-codes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category_id: categoryId,
          service_name: 'Название сервиса',
          service_description: null,
          code: 'PROMO',
          discount: 'Скидка',
          partner_url: null,
          sort_order: codesInCat.length * 10,
        }),
      })
      if (res.ok) {
        const created: PromoCode = await res.json()
        setCodes(prev => [...prev, created])
      }
    } finally { setSaving(null) }
  }

  async function updateCode(id: number, patch: Partial<PromoCode>) {
    setSaving(`code-${id}`)
    setCodes(prev => prev.map(c => c.id === id ? { ...c, ...patch } : c))
    try {
      await fetch(`/api/admin/promo-codes/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      })
    } finally { setSaving(null) }
  }

  async function deleteCode(id: number) {
    if (!confirm('Удалить промокод?')) return
    setSaving(`code-${id}`)
    try {
      await fetch(`/api/admin/promo-codes/${id}`, { method: 'DELETE' })
      setCodes(prev => prev.filter(c => c.id !== id))
    } finally { setSaving(null) }
  }

  if (loading) {
    return <div className="text-center py-8 text-[#8892a0]">Загрузка...</div>
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Folder className="w-5 h-5 text-[#ff6b35]" />
            Промокоды
          </h2>
          <p className="text-sm text-[#8892a0] mt-1">
            Категории и промокоды для лендинга{' '}
            <span className="font-mono">/</span>{' '}
            (когда активен «Промокоды (Яндекс.Директ)»).
          </p>
        </div>
        <button
          onClick={addCategory}
          disabled={saving === 'new-cat'}
          className="px-4 py-2 rounded-lg bg-[#ff6b35] hover:bg-[#ff5722] disabled:opacity-60 text-white font-bold text-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Категория
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="p-8 rounded-lg bg-[#0f3460] border-2 border-dashed border-[#2a3f5f] text-center text-[#8892a0]">
          Нет категорий. Добавь первую, чтобы появилась на лендинге.
        </div>
      ) : (
        <div className="space-y-3">
          {categories.map((cat, i) => {
            const catCodes = codes
              .filter(c => c.category_id === cat.id)
              .sort((a, b) => a.sort_order - b.sort_order)
            const expanded = expandedCat === cat.id

            return (
              <div
                key={cat.id}
                className="rounded-lg border-2 bg-[#0f3460]"
                style={{
                  borderColor: cat.is_active ? '#2a3f5f' : '#1a2845',
                  opacity: cat.is_active ? 1 : 0.6,
                }}
              >
                {/* Category header row */}
                <div className="p-3 flex items-center gap-3 flex-wrap">
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => moveCategory(i, -1)}
                      disabled={i === 0}
                      className="text-[#8892a0] hover:text-white disabled:opacity-30"
                      aria-label="Выше"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveCategory(i, 1)}
                      disabled={i === categories.length - 1}
                      className="text-[#8892a0] hover:text-white disabled:opacity-30"
                      aria-label="Ниже"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex-1 min-w-[200px] grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      value={cat.name}
                      onChange={e => updateCategory(cat.id, { name: e.target.value })}
                      placeholder="Название"
                      className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm"
                    />
                    {/* Icon stored as text (emoji or short label). Lendings
                        render it as plain text so emoji is the simplest
                        choice for admins. ?? '' avoids controlled-input
                        warnings when DB value is null. */}
                    <input
                      value={cat.icon ?? ''}
                      onChange={e => updateCategory(cat.id, { icon: e.target.value || null })}
                      placeholder="Иконка (emoji, напр. 🛒)"
                      className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm"
                      maxLength={10}
                    />
                    <input
                      value={cat.slug}
                      onChange={e => updateCategory(cat.id, { slug: e.target.value })}
                      placeholder="slug (a-z, 0-9, -)"
                      className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm font-mono"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => updateCategory(cat.id, { is_active: !cat.is_active })}
                      title={cat.is_active ? 'Скрыть' : 'Показать'}
                      className="p-2 rounded hover:bg-[#16213e]"
                    >
                      {cat.is_active ? (
                        <Eye className="w-4 h-4 text-[#22c55e]" />
                      ) : (
                        <EyeOff className="w-4 h-4 text-[#8892a0]" />
                      )}
                    </button>
                    <button
                      onClick={() => setExpandedCat(expanded ? null : cat.id)}
                      className="p-2 rounded hover:bg-[#16213e] flex items-center gap-1 text-sm"
                    >
                      <Tag className="w-4 h-4 text-[#ff6b35]" />
                      <span>{catCodes.length}</span>
                      {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => deleteCategory(cat.id)}
                      className="p-2 rounded hover:bg-[#16213e] text-[#e94560]"
                      aria-label="Удалить категорию"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Codes list */}
                {expanded && (
                  <div className="border-t border-[#2a3f5f] p-3 space-y-2 bg-[#0a1a35]">
                    {catCodes.length === 0 && (
                      <div className="text-sm text-[#8892a0] py-2 text-center">
                        В категории нет промокодов.
                      </div>
                    )}
                    {catCodes.map(code => (
                      <div
                        key={code.id}
                        className="p-3 rounded bg-[#0f3460] border border-[#2a3f5f]"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <input
                            value={code.service_name}
                            onChange={e => updateCode(code.id, { service_name: e.target.value })}
                            placeholder="Название сервиса (Ozon, Wildberries…)"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm font-bold"
                          />
                          <input
                            value={code.discount ?? ''}
                            onChange={e => updateCode(code.id, { discount: e.target.value || null })}
                            placeholder="Скидка (−500 ₽ / до 30% / 2 месяца бесплатно)"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm"
                          />
                          <input
                            value={code.code ?? ''}
                            onChange={e => updateCode(code.id, { code: e.target.value || null })}
                            placeholder="Сам промокод (пусто = скидка по ссылке)"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm font-mono"
                          />
                          <input
                            value={code.partner_url ?? ''}
                            onChange={e => updateCode(code.id, { partner_url: e.target.value || null })}
                            placeholder="Ссылка на сайт (https://...)"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm"
                          />
                          <textarea
                            value={code.service_description ?? ''}
                            onChange={e => updateCode(code.id, { service_description: e.target.value || null })}
                            placeholder="Краткое описание сервиса (опционально)"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm md:col-span-2 min-h-[60px]"
                            maxLength={300}
                          />
                          <input
                            type="date"
                            value={code.expires_at ? code.expires_at.slice(0, 10) : ''}
                            onChange={e => updateCode(code.id, { expires_at: e.target.value || null })}
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm"
                            title="Дата окончания акции"
                          />
                          <input
                            type="number"
                            value={code.sort_order}
                            onChange={e => updateCode(code.id, { sort_order: Number(e.target.value) || 0 })}
                            placeholder="Порядок"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm"
                            title="Порядок сортировки внутри категории"
                          />
                        </div>

                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() => updateCode(code.id, { is_active: !code.is_active })}
                            className="px-3 py-1.5 rounded bg-[#16213e] hover:bg-[#1a2845] text-xs flex items-center gap-1.5"
                          >
                            {code.is_active ? (
                              <>
                                <Eye className="w-3.5 h-3.5 text-[#22c55e]" />
                                Активен
                              </>
                            ) : (
                              <>
                                <EyeOff className="w-3.5 h-3.5 text-[#8892a0]" />
                                Скрыт
                              </>
                            )}
                          </button>
                          <div className="flex-1" />
                          {saving === `code-${code.id}` && (
                            <span className="text-xs text-[#8892a0] flex items-center gap-1">
                              <Save className="w-3 h-3 animate-pulse" />
                              Сохранение...
                            </span>
                          )}
                          <button
                            onClick={() => deleteCode(code.id)}
                            className="p-1.5 rounded text-[#e94560] hover:bg-[#16213e]"
                            aria-label="Удалить промокод"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <button
                      onClick={() => addCode(cat.id)}
                      disabled={saving === `new-code-${cat.id}`}
                      className="w-full px-3 py-2 rounded border-2 border-dashed border-[#2a3f5f] hover:border-[#ff6b35] text-sm text-[#8892a0] hover:text-[#ff6b35] flex items-center justify-center gap-2 disabled:opacity-60"
                    >
                      <Plus className="w-4 h-4" />
                      Добавить промокод
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
