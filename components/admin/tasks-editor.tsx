'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  Plus, Trash2, GripVertical, Eye, EyeOff, Save, Bell, ShieldCheck,
  ChevronUp, ChevronDown, Image, Link, Type, Palette, Tag, AlignLeft, Timer
} from 'lucide-react'

interface SubTask {
  id: string
  position: number
  title: string
  description: string
  image_url: string | null
  button_text: string
  button_url: string
  button_color: string
  badge_text: string | null
  is_active: boolean
  timer_enabled: boolean
  timer_seconds: number
  is_push_task: boolean
  is_verify_task: boolean
}

const PRESET_COLORS = [
  { label: 'Оранжевый', value: '#ff6b35' },
  { label: 'Синий TG', value: '#2ca5e0' },
  { label: 'Зелёный', value: '#22c55e' },
  { label: 'Красный', value: '#e94560' },
  { label: 'Фиолетовый', value: '#8b5cf6' },
  { label: 'Жёлтый', value: '#f59e0b' },
]

function TaskCard({
  task,
  index,
  total,
  onUpdate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onToggle,
  saving,
}: {
  task: SubTask
  index: number
  total: number
  onUpdate: (id: string, field: keyof SubTask, value: string | boolean | number | null) => void
  onDelete: (id: string) => void
  onMoveUp: (index: number) => void
  onMoveDown: (index: number) => void
  onToggle: (id: string, current: boolean) => void
  saving: string | null
}) {
  const [expanded, setExpanded] = useState(true)

  return (
    <div className={`rounded-xl border transition-all duration-200 ${task.is_active ? 'border-[#2a3f5f] bg-[#16213e]' : 'border-[#1a2847] bg-[#0f1929] opacity-60'}`}>
      {/* Card Header */}
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer select-none"
        onClick={() => setExpanded(!expanded)}
      >
        <GripVertical className="w-4 h-4 text-[#2a3f5f] flex-shrink-0" />
        <div
          className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
          style={{ background: `linear-gradient(135deg, ${task.button_color}, ${task.button_color}aa)` }}
        >
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-white text-sm truncate">{task.title}</div>
          <div className="text-xs text-[#8892a0] truncate">{task.button_url}</div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {saving === task.id && (
            <span className="text-xs text-[#ff6b35] animate-pulse">Сохранение...</span>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); onToggle(task.id, task.is_active) }}
            className={`p-1.5 rounded-lg transition-colors ${task.is_active ? 'text-green-400 hover:bg-green-400/10' : 'text-[#8892a0] hover:bg-white/10'}`}
            title={task.is_active ? 'Скрыть' : 'Показать'}
          >
            {task.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onMoveUp(index) }}
            disabled={index === 0}
            className="p-1.5 rounded-lg text-[#8892a0] hover:bg-white/10 disabled:opacity-30 transition-colors"
          >
            <ChevronUp className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onMoveDown(index) }}
            disabled={index === total - 1}
            className="p-1.5 rounded-lg text-[#8892a0] hover:bg-white/10 disabled:opacity-30 transition-colors"
          >
            <ChevronDown className="w-4 h-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(task.id) }}
            className="p-1.5 rounded-lg text-red-400 hover:bg-red-400/10 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <ChevronDown
            className={`w-4 h-4 text-[#8892a0] transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </div>
      </div>

      {/* Card Body */}
      {expanded && (
        <div className="px-4 pb-5 space-y-4 border-t border-[#2a3f5f]/50 pt-4">
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Title */}
            <div className="sm:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <Type className="w-3.5 h-3.5" /> Заголовок
              </label>
              <input
                type="text"
                value={task.title}
                onChange={(e) => onUpdate(task.id, 'title', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] transition-colors"
                placeholder="Заголовок задания"
              />
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <AlignLeft className="w-3.5 h-3.5" /> Описание
              </label>
              <textarea
                value={task.description}
                onChange={(e) => onUpdate(task.id, 'description', e.target.value)}
                rows={3}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] transition-colors resize-none"
                placeholder="Описание задания для пользователя"
              />
            </div>

            {/* Image URL */}
            <div className="sm:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <Image className="w-3.5 h-3.5" /> URL картинки
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={task.image_url || ''}
                  onChange={(e) => onUpdate(task.id, 'image_url', e.target.value || null)}
                  className="flex-1 px-3 py-2.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] transition-colors"
                  placeholder="https://example.com/image.png"
                />
                {task.image_url && (
                  <div className="w-10 h-10 rounded-lg bg-[#0f3460] border border-[#2a3f5f] flex items-center justify-center overflow-hidden flex-shrink-0">
                    <img
                      src={task.image_url}
                      alt=""
                      className="w-full h-full object-contain p-1"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Button Text */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <Type className="w-3.5 h-3.5" /> Текст кнопки
              </label>
              <input
                type="text"
                value={task.button_text}
                onChange={(e) => onUpdate(task.id, 'button_text', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] transition-colors"
                placeholder="Выполнить задание"
              />
            </div>

            {/* Badge */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <Tag className="w-3.5 h-3.5" /> Бейдж (необязательно)
              </label>
              <input
                type="text"
                value={task.badge_text || ''}
                onChange={(e) => onUpdate(task.id, 'badge_text', e.target.value || null)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] transition-colors"
                placeholder="Шаг 1"
              />
            </div>

            {/* Button URL */}
            <div className="sm:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <Link className="w-3.5 h-3.5" /> URL кнопки
              </label>
              <input
                type="text"
                value={task.button_url}
                onChange={(e) => onUpdate(task.id, 'button_url', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] transition-colors"
                placeholder="https://t.me/link1 | https://t.me/link2 | https://t.me/link3"
              />
              <p className="text-[10px] text-[#8892a0]/60 mt-1.5">
                Для рандомизации разделяй ссылки через <span className="text-[#ff6b35] font-mono font-bold">|</span> — при каждом нажатии будет открываться случайная ссылка.
              </p>
              {task.button_url.includes('|') && (
                <div className="mt-2 px-3 py-2 rounded-lg text-xs" style={{ background: 'rgba(255,107,53,0.08)', border: '1px solid rgba(255,107,53,0.2)', color: '#ff6b35' }}>
                  Рандомизация активна — {task.button_url.split('|').filter(u => u.trim()).length} ссылок
                </div>
              )}
            </div>

            {/* Button Color */}
            <div className="sm:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <Palette className="w-3.5 h-3.5" /> Цвет кнопки
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {PRESET_COLORS.map((c) => (
                  <button
                    key={c.value}
                    onClick={() => onUpdate(task.id, 'button_color', c.value)}
                    title={c.label}
                    className="w-8 h-8 rounded-full border-2 transition-all hover:scale-110"
                    style={{
                      background: c.value,
                      borderColor: task.button_color === c.value ? 'white' : 'transparent',
                    }}
                  />
                ))}
                <div className="flex items-center gap-2 ml-1">
                  <input
                    type="color"
                    value={task.button_color}
                    onChange={(e) => onUpdate(task.id, 'button_color', e.target.value)}
                    className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                    title="Свой цвет"
                  />
                  <span className="text-xs text-[#8892a0] font-mono">{task.button_color}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Verify task toggle */}
          <div
            className="flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer select-none"
            style={{ background: task.is_verify_task ? 'rgba(34,197,94,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${task.is_verify_task ? 'rgba(34,197,94,0.3)' : 'rgba(42,63,95,0.6)'}` }}
            onClick={() => onUpdate(task.id, 'is_verify_task', !task.is_verify_task)}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: task.is_verify_task ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.05)' }}
              >
                <ShieldCheck className={`w-4 h-4 ${task.is_verify_task ? 'text-green-400' : 'text-[#8892a0]'}`} />
              </div>
              <div>
                <p className={`text-sm font-semibold ${task.is_verify_task ? 'text-white' : 'text-[#8892a0]'}`}>
                  Задание с проверкой
                </p>
                <p className="text-xs text-[#8892a0]">
                  Кнопка «Я выполнил» с защитой от пропуска (двойная проверка)
                </p>
              </div>
            </div>
            <div
              className="relative w-11 h-6 rounded-full transition-colors duration-300 flex-shrink-0"
              style={{ background: task.is_verify_task ? '#22c55e' : 'rgba(255,255,255,0.1)' }}
            >
              <div
                className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300"
                style={{ transform: task.is_verify_task ? 'translateX(22px)' : 'translateX(2px)' }}
              />
            </div>
          </div>

          {/* Push task toggle */}
          <div
            className="flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer select-none"
            style={{ background: task.is_push_task ? 'rgba(168,85,247,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${task.is_push_task ? 'rgba(168,85,247,0.3)' : 'rgba(42,63,95,0.6)'}` }}
            onClick={() => onUpdate(task.id, 'is_push_task', !task.is_push_task)}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: task.is_push_task ? 'rgba(168,85,247,0.2)' : 'rgba(255,255,255,0.05)' }}
              >
                <Bell className={`w-4 h-4 ${task.is_push_task ? 'text-purple-400' : 'text-[#8892a0]'}`} />
              </div>
              <div>
                <p className={`text-sm font-semibold ${task.is_push_task ? 'text-white' : 'text-[#8892a0]'}`}>
                  Push-уведомления
                </p>
                <p className="text-xs text-[#8892a0]">
                  Кнопка запросит разрешение на уведомления
                </p>
              </div>
            </div>
            <div
              className="relative w-11 h-6 rounded-full transition-colors duration-300 flex-shrink-0"
              style={{ background: task.is_push_task ? '#a855f7' : 'rgba(255,255,255,0.1)' }}
            >
              <div
                className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300"
                style={{ transform: task.is_push_task ? 'translateX(22px)' : 'translateX(2px)' }}
              />
            </div>
          </div>

          {/* Timer settings */}
          <div className="rounded-xl border border-[#2a3f5f]/60 overflow-hidden">
            <div
              className="flex items-center justify-between px-4 py-3 cursor-pointer select-none"
              style={{ background: task.timer_enabled ? 'rgba(255, 107, 53, 0.08)' : 'rgba(255,255,255,0.02)' }}
              onClick={() => onUpdate(task.id, 'timer_enabled', !task.timer_enabled)}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: task.timer_enabled ? 'rgba(255, 107, 53, 0.2)' : 'rgba(255,255,255,0.05)' }}
                >
                  <Timer className={`w-4 h-4 ${task.timer_enabled ? 'text-[#ff6b35]' : 'text-[#8892a0]'}`} />
                </div>
                <div>
                  <p className={`text-sm font-semibold ${task.timer_enabled ? 'text-white' : 'text-[#8892a0]'}`}>
                    Таймер ожидания
                  </p>
                  <p className="text-xs text-[#8892a0]">
                    Кнопка &quot;Далее&quot; появится после истечения таймера
                  </p>
                </div>
              </div>
              {/* Toggle switch */}
              <div
                className="relative w-11 h-6 rounded-full transition-colors duration-300 flex-shrink-0"
                style={{ background: task.timer_enabled ? '#ff6b35' : 'rgba(255,255,255,0.1)' }}
              >
                <div
                  className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300"
                  style={{ transform: task.timer_enabled ? 'translateX(22px)' : 'translateX(2px)' }}
                />
              </div>
            </div>

            {task.timer_enabled && (
              <div className="px-4 pb-4 pt-3 border-t border-[#2a3f5f]/40">
                <label className="text-xs font-medium text-[#8892a0] mb-3 block">
                  Длительность таймера: <span className="text-[#ff6b35] font-bold">{task.timer_seconds} сек</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={5}
                    max={120}
                    step={5}
                    value={task.timer_seconds}
                    onChange={(e) => onUpdate(task.id, 'timer_seconds', e.target.value)}
                    className="flex-1 h-2 rounded-full appearance-none cursor-pointer"
                    style={{ accentColor: '#ff6b35' }}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <input
                    type="number"
                    min={5}
                    max={120}
                    value={task.timer_seconds}
                    onChange={(e) => onUpdate(task.id, 'timer_seconds', e.target.value)}
                    className="w-16 px-2 py-1.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm text-center focus:outline-none focus:border-[#ff6b35]"
                    onClick={(e) => e.stopPropagation()}
                  />
                  <span className="text-xs text-[#8892a0]">сек</span>
                </div>
                <div className="flex justify-between text-xs text-[#8892a0]/50 mt-1 px-0.5">
                  <span>5 сек</span>
                  <span>30 сек</span>
                  <span>60 сек</span>
                  <span>120 сек</span>
                </div>

                {/* Presets */}
                <div className="flex gap-2 mt-3 flex-wrap">
                  {[10, 15, 20, 30, 60].map((sec) => (
                    <button
                      key={sec}
                      onClick={(e) => { e.stopPropagation(); onUpdate(task.id, 'timer_seconds', sec) }}
                      className="px-3 py-1 rounded-lg text-xs font-medium transition-all"
                      style={{
                        background: task.timer_seconds === sec ? 'rgba(255, 107, 53, 0.2)' : 'rgba(255,255,255,0.05)',
                        border: `1px solid ${task.timer_seconds === sec ? 'rgba(255, 107, 53, 0.5)' : 'rgba(255,255,255,0.08)'}`,
                        color: task.timer_seconds === sec ? '#ff6b35' : '#8892a0',
                      }}
                    >
                      {sec}с
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Preview button */}
          <div className="pt-1">
            <p className="text-xs text-[#8892a0] mb-2">Предпросмотр кнопки:</p>
            <button
              className="px-6 py-2.5 rounded-xl font-bold text-white text-sm flex items-center gap-2 pointer-events-none"
              style={{ background: `linear-gradient(135deg, ${task.button_color}, ${task.button_color}cc)` }}
            >
              {task.button_text}
              <ChevronDown className="w-4 h-4 -rotate-90" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function TasksEditor() {
  const [tasks, setTasks] = useState<SubTask[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [saveTimer, setSaveTimer] = useState<Record<string, ReturnType<typeof setTimeout>>>({})

  useEffect(() => {
    loadTasks()
  }, [])

  const loadTasks = async () => {
    setLoading(true)
    try {
      const supabase = createClient()
      const { data, error } = await supabase
        .from('sub_tasks')
        .select('*')
        .order('position', { ascending: true })
      if (error) throw error
      setTasks(data || [])
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }

  const saveTask = async (task: SubTask) => {
    setSaving(task.id)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('sub_tasks')
        .update({
          title: task.title,
          description: task.description,
          image_url: task.image_url,
          button_text: task.button_text,
          button_url: task.button_url,
          button_color: task.button_color,
          badge_text: task.badge_text,
          is_active: task.is_active,
          position: task.position,
          timer_enabled: task.timer_enabled,
          timer_seconds: task.timer_seconds,
          is_push_task: task.is_push_task,
          is_verify_task: task.is_verify_task,
          updated_at: new Date().toISOString(),
        })
        .eq('id', task.id)
      if (error) throw error
    } catch {
      // silent
    } finally {
      setSaving(null)
    }
  }

  const handleUpdate = (id: string, field: keyof SubTask, value: string | boolean | number | null) => {
    const parsed = field === 'timer_seconds' ? Number(value) : value
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: parsed } : t)))

    // Debounce auto-save
    if (saveTimer[id]) clearTimeout(saveTimer[id])
    const timer = setTimeout(() => {
      const updated = tasks.find((t) => t.id === id)
      if (updated) saveTask({ ...updated, [field]: parsed })
    }, 800)
    setSaveTimer((prev) => ({ ...prev, [id]: timer }))
  }

  const handleToggle = async (id: string, current: boolean) => {
    handleUpdate(id, 'is_active', !current)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить это задание?')) return
    try {
      const supabase = createClient()
      await supabase.from('sub_tasks').delete().eq('id', id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch {
      // silent
    } finally {
      setDeleting(null)
    }
  }

  const handleMoveUp = async (index: number) => {
    if (index === 0) return
    const newTasks = [...tasks]
    ;[newTasks[index - 1], newTasks[index]] = [newTasks[index], newTasks[index - 1]]
    const updated = newTasks.map((t, i) => ({ ...t, position: i + 1 }))
    setTasks(updated)

    const supabase = createClient()
    await Promise.all(
      updated.slice(index - 1, index + 1).map((t) =>
        supabase.from('sub_tasks').update({ position: t.position }).eq('id', t.id)
      )
    )
  }

  const handleMoveDown = async (index: number) => {
    if (index === tasks.length - 1) return
    const newTasks = [...tasks]
    ;[newTasks[index], newTasks[index + 1]] = [newTasks[index + 1], newTasks[index]]
    const updated = newTasks.map((t, i) => ({ ...t, position: i + 1 }))
    setTasks(updated)

    const supabase = createClient()
    await Promise.all(
      updated.slice(index, index + 2).map((t) =>
        supabase.from('sub_tasks').update({ position: t.position }).eq('id', t.id)
      )
    )
  }

  const handleAdd = async () => {
    try {
      const supabase = createClient()
      const maxPos = tasks.length > 0 ? Math.max(...tasks.map((t) => t.position)) : 0
      const { data, error } = await supabase
        .from('sub_tasks')
        .insert({
          position: maxPos + 1,
          title: 'Новое задание',
          description: 'Описание нового задания',
          button_text: 'Выполнить',
          button_url: 'https://t.me/standoff2codes',
          button_color: '#ff6b35',
          badge_text: `Шаг ${maxPos + 1}`,
          is_active: true,
          timer_enabled: false,
          timer_seconds: 15,
          is_push_task: false,
          is_verify_task: false,
        })
        .select()
        .single()
      if (error) throw error
      setTasks((prev) => [...prev, data])
    } catch {
      // silent
    } finally {
      setAdding(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-[#ff6b35] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Задания страницы /sub</h2>
          <p className="text-sm text-[#8892a0] mt-0.5">
            {tasks.filter((t) => t.is_active).length} активных из {tasks.length} заданий
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/sub"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-[#2a3f5f] text-[#8892a0] hover:text-white hover:border-[#ff6b35] transition-colors text-sm"
          >
            <Eye className="w-4 h-4" />
            Просмотр
          </a>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-white text-sm transition-all active:scale-95"
            style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}
          >
            <Plus className="w-4 h-4" />
            Добавить задание
          </button>
        </div>
      </div>

      {/* Auto-save hint */}
      <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#0f3460]/50 border border-[#2a3f5f]">
        <Save className="w-3.5 h-3.5 text-[#ff6b35]" />
        <span className="text-xs text-[#8892a0]">Изменения сохраняются автоматически</span>
      </div>

      {/* Tasks list */}
      {tasks.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-[#2a3f5f] rounded-xl">
          <p className="text-[#8892a0] mb-4">Заданий пока нет</p>
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-white text-sm mx-auto"
            style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}
          >
            <Plus className="w-4 h-4" />
            Создать первое задание
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task, index) => (
            <TaskCard
              key={task.id}
              task={task}
              index={index}
              total={tasks.length}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
              onToggle={handleToggle}
              saving={saving}
            />
          ))}
        </div>
      )}
    </div>
  )
}
