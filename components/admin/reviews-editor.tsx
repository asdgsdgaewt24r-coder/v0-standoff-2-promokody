'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Star, Plus, Trash2, Eye, EyeOff, Save, Loader2 } from 'lucide-react'

interface Review {
  id: number
  username: string
  avatar: string
  rating: number
  text: string
  is_visible: boolean
  created_at: string
}

export default function ReviewsEditor() {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<number | null>(null)
  const [deleting, setDeleting] = useState<number | null>(null)
  const [adding, setAdding] = useState(false)
  const [newReview, setNewReview] = useState({ username: '', text: '', rating: 5 })
  const [showAddForm, setShowAddForm] = useState(false)

  const supabase = createClient()

  useEffect(() => {
    loadReviews()
  }, [])

  const loadReviews = async () => {
    setLoading(true)
    try {
      const { data } = await supabase
        .from('reviews')
        .select('*')
        .order('created_at', { ascending: false })
      if (data) setReviews(data)
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }

  const toggleVisible = async (review: Review) => {
    setSaving(review.id)
    try {
      await supabase
        .from('reviews')
        .update({ is_visible: !review.is_visible })
        .eq('id', review.id)
      setReviews(prev => prev.map(r => r.id === review.id ? { ...r, is_visible: !r.is_visible } : r))
    } catch {
      // silent
    } finally {
      setSaving(null)
    }
  }

  const deleteReview = async (id: number) => {
    setDeleting(id)
    try {
      await supabase.from('reviews').delete().eq('id', id)
      setReviews(prev => prev.filter(r => r.id !== id))
    } catch {
      // silent
    } finally {
      setDeleting(null)
    }
  }

  const addReview = async () => {
    if (!newReview.username.trim() || !newReview.text.trim()) return
    setAdding(true)
    try {
      const { data } = await supabase
        .from('reviews')
        .insert({ username: newReview.username, text: newReview.text, rating: newReview.rating })
        .select()
        .single()
      if (data) setReviews(prev => [data, ...prev])
      setNewReview({ username: '', text: '', rating: 5 })
      setShowAddForm(false)
    } catch {
      // silent
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Отзывы</h2>
          <p className="text-[#8892a0] text-sm mt-1">Управление отзывами на финальном экране /sub</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm text-white transition-colors"
          style={{ background: '#ff6b35' }}
        >
          <Plus className="w-4 h-4" />
          Добавить
        </button>
      </div>

      {/* Add form */}
      {showAddForm && (
        <div className="bg-[#0f3460] border border-[#2a3f5f] rounded-lg p-5 space-y-4">
          <h3 className="font-semibold text-white">Новый отзыв</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-[#8892a0] mb-1 block">Имя пользователя</label>
              <input
                type="text"
                value={newReview.username}
                onChange={e => setNewReview(p => ({ ...p, username: e.target.value }))}
                placeholder="NightKiller_SO2"
                className="w-full px-3 py-2 rounded-lg bg-[#16213e] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] text-sm"
              />
            </div>
            <div>
              <label className="text-sm text-[#8892a0] mb-1 block">Рейтинг</label>
              <select
                value={newReview.rating}
                onChange={e => setNewReview(p => ({ ...p, rating: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-lg bg-[#16213e] border border-[#2a3f5f] text-white focus:outline-none focus:border-[#ff6b35] text-sm"
              >
                {[5, 4, 3, 2, 1].map(r => <option key={r} value={r}>{r} звезд</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-sm text-[#8892a0] mb-1 block">Текст отзыва</label>
            <textarea
              value={newReview.text}
              onChange={e => setNewReview(p => ({ ...p, text: e.target.value }))}
              placeholder="Получил нож за 5 минут, всё честно!"
              rows={3}
              className="w-full px-3 py-2 rounded-lg bg-[#16213e] border border-[#2a3f5f] text-white placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] text-sm resize-none"
            />
          </div>
          <div className="flex gap-3">
            <button
              onClick={addReview}
              disabled={adding}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-50"
              style={{ background: '#ff6b35' }}
            >
              {adding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Сохранить
            </button>
            <button
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 rounded-lg text-sm text-[#8892a0] hover:text-white transition-colors bg-[#16213e]"
            >
              Отмена
            </button>
          </div>
        </div>
      )}

      {/* Reviews list */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 animate-spin text-[#ff6b35]" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-12 text-[#8892a0]">Нет отзывов</div>
      ) : (
        <div className="space-y-3">
          {reviews.map(review => (
            <div
              key={review.id}
              className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-4 flex items-start gap-4"
              style={{ opacity: review.is_visible ? 1 : 0.5 }}
            >
              {/* Avatar placeholder */}
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold text-sm"
                style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}
              >
                {review.username.charAt(0).toUpperCase()}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-white text-sm">{review.username}</span>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-[#2a3f5f]'}`}
                      />
                    ))}
                  </div>
                  {!review.is_visible && (
                    <span className="text-xs text-[#8892a0] bg-[#0f3460] px-2 py-0.5 rounded">Скрыт</span>
                  )}
                </div>
                <p className="text-[#8892a0] text-sm leading-relaxed">{review.text}</p>
              </div>

              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={() => toggleVisible(review)}
                  disabled={saving === review.id}
                  className="p-2 rounded-lg transition-colors text-[#8892a0] hover:text-white bg-[#0f3460]"
                  title={review.is_visible ? 'Скрыть' : 'Показать'}
                >
                  {saving === review.id
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : review.is_visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />
                  }
                </button>
                <button
                  onClick={() => deleteReview(review.id)}
                  disabled={deleting === review.id}
                  className="p-2 rounded-lg transition-colors text-[#8892a0] hover:text-red-400 bg-[#0f3460]"
                  title="Удалить"
                >
                  {deleting === review.id
                    ? <Loader2 className="w-4 h-4 animate-spin" />
                    : <Trash2 className="w-4 h-4" />
                  }
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
