'use client'

import { useEffect, useState } from 'react'
import {
  Plus, Trash2, ChevronDown, ChevronUp, Save, Tag, Folder,
  ArrowUp, ArrowDown, Eye, EyeOff,
} from 'lucide-react'

interface Category {
  id: number
  slug: string
  name: string
  icon: string
  description: string | null
  sort_order: number
  is_active: boolean
}

interface PromoCode {
  id: number
  category_id: number
  service_name: string
  service_logo: string | null
  code: string
  discount_text: string
  description: string | null
  conditions: string | null
  expires_at: string | null
  external_url: string | null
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
      const slug = `cat-${Date.now()}`
      const res = await fetch('/api/admin/promo-categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          name: 'Новая категория',
          icon: 'Tag',
          sort_order: categories.length,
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
    // Optimistic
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
    if (!confirm('Удалить категорию со всеми промокодами?')) return
    setSaving(`cat-${id}`)
    try {
      await fetch(`/api/admin/promo-categories/${id}`, { method: 'DELETE' })
      setCategories(prev => prev.filter(c => c.id !== id))
      setCodes(prev => prev.filter(code => code.category_id !== id))
    } finally { setSaving(null) }
  }

  async function moveCategory(index: number, dir: -1 | 1) {
    const target = index + dir
    if (target < 0 || target >= categories.length) return
    const next = [...categories]
    ;[next[index], next[target]] = [next[target], next[index]]
    setCategories(next)
    // Persist new sort_order for the two affected rows only
    await Promise.all([
      updateCategory(next[index].id, { sort_order: index }),
      updateCategory(next[target].id, { sort_order: target }),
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
          code: 'PROMO123',
          discount_text: 'Скидка 10%',
          sort_order: codesInCat.length,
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
    return (
      <div className="text-center py-8 text-[#8892a0]">Загрузка...</div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Folder className="w-5 h-5 text-[#ff6b35]" />
            Промокоды
          </h2>
          <p className="text-sm text-[#8892a0] mt-1">
            Категории и промокоды для лендинга <span className="font-mono">/</span>{' '}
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

      {/* Categories */}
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
                {/* Category header */}
                <div className="p-3 flex items-center gap-3">
                  <div className="flex flex-col gap-1">
                    <button
                      onClick={() => moveCategory(i, -1)}
                      disabled={i === 0}
                      className="text-[#8892a0] hover:text-white disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => moveCategory(i, 1)}
                      disabled={i === categories.length - 1}
                      className="text-[#8892a0] hover:text-white disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-2">
                    <input
                      value={cat.name}
                      onChange={e => updateCategory(cat.id, { name: e.target.value })}
                      placeholder="Название"
                      className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm"
                    />
                    <input
                      value={cat.icon}
                      onChange={e => updateCategory(cat.id, { icon: e.target.value })}
                      placeholder="Иконка (lucide-react имя, напр. ShoppingCart)"
                      className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm font-mono"
                    />
                    <input
                      value={cat.slug}
                      onChange={e => updateCategory(cat.id, { slug: e.target.value })}
                      placeholder="slug"
                      className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm font-mono"
                    />
                  </div>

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
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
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
                            value={code.discount_text}
                            onChange={e => updateCode(code.id, { discount_text: e.target.value })}
                            placeholder="Что даёт (Скидка 500 ₽ / −15% / Бесплатная доставка)"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm"
                          />
                          <input
                            value={code.code}
                            onChange={e => updateCode(code.id, { code: e.target.value })}
                            placeholder="Сам код"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm font-mono"
                          />
                          <input
                            value={code.service_logo || ''}
                            onChange={e => updateCode(code.id, { service_logo: e.target.value || null })}
                            placeholder="URL логотипа (опционально)"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm"
                          />
                          <input
                            value={code.external_url || ''}
                            onChange={e => updateCode(code.id, { external_url: e.target.value || null })}
                            placeholder="Ссылка на сайт сервиса (опционально)"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm md:col-span-2"
                          />
                          <textarea
                            value={code.description || ''}
                            onChange={e => updateCode(code.id, { description: e.target.value || null })}
                            placeholder="Описание (опционально)"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm md:col-span-2 min-h-[60px]"
                          />
                          <textarea
                            value={code.conditions || ''}
                            onChange={e => updateCode(code.id, { conditions: e.target.value || null })}
                            placeholder="Условия использования (для юзеров и модерации ЯД)"
                            className="px-3 py-2 rounded bg-[#16213e] border border-[#2a3f5f] text-sm md:col-span-2 min-h-[60px]"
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
