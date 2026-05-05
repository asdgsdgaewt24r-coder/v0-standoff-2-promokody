'use client'

/**
 * BrawlTasksEditor — полная копия TasksEditor, но работает
 * с /api/brawl-tasks вместо /api/sub-tasks.
 * Все стили идентичны, только API endpoint и дефолтный цвет отличаются.
 */

import { useEffect, useRef, useState } from 'react'
import {
  Plus, Trash2, GripVertical, Eye, EyeOff, Save, Bell, ShieldCheck,
  ChevronUp, ChevronDown, Image, Link, Type, Palette, Tag, AlignLeft, Timer,
  Upload, X, LinkIcon, AlertCircle, CheckCircle2
} from 'lucide-react'

interface BrawlTask {
  id: string
  position: number
  title: string
  description: string
  image_url: string | null
  image_position: string
  image_scale: number
  image_fit: string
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

const IMAGE_FITS = [
  { label: 'Заполнить', value: 'cover', desc: 'Обрезает края, заполняет область' },
  { label: 'Вписать', value: 'contain', desc: 'Показывает всю картинку' },
  { label: 'Растянуть', value: 'fill', desc: 'Растягивает до размеров блока' },
]

const PRESET_COLORS = [
  { label: 'Золотой', value: '#FFD700' },
  { label: 'Оранжевый', value: '#FF8C00' },
  { label: 'Фиолетовый', value: '#A855F7' },
  { label: 'Синий', value: '#3B82F6' },
  { label: 'Зелёный', value: '#22C55E' },
  { label: 'Красный', value: '#F43F5E' },
]

// ── TaskCard ──────────────────────────────────────────────────────────────────
function TaskCard({
  task, index, total, onUpdate, onDelete, onMoveUp, onMoveDown, onToggle, saving,
}: {
  task: BrawlTask
  index: number
  total: number
  onUpdate: (id: string, field: keyof BrawlTask, value: string | boolean | number | null) => void
  onDelete: (id: string) => void
  onMoveUp: (index: number) => void
  onMoveDown: (index: number) => void
  onToggle: (id: string, current: boolean) => void
  saving: string | null
}) {
  const [expanded, setExpanded] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload')
  const [urlInput, setUrlInput] = useState(task.image_url || '')
  const [urlStatus, setUrlStatus] = useState<'idle' | 'checking' | 'ok' | 'error'>('idle')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const urlDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleUrlChange = (val: string) => {
    setUrlInput(val)
    setUrlStatus('idle')
    if (urlDebounceRef.current) clearTimeout(urlDebounceRef.current)
    if (!val.trim()) return
    urlDebounceRef.current = setTimeout(() => {
      setUrlStatus('checking')
      const img = new window.Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => { setUrlStatus('ok'); onUpdate(task.id, 'image_url', val.trim()) }
      img.onerror = () => setUrlStatus('error')
      img.src = val.trim()
    }, 600)
  }

  const handleUrlApply = () => {
    if (!urlInput.trim()) return
    setUrlStatus('checking')
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => { setUrlStatus('ok'); onUpdate(task.id, 'image_url', urlInput.trim()) }
    img.onerror = () => setUrlStatus('error')
    img.src = urlInput.trim()
  }

  const handleFileUpload = async (file: File) => {
    setUploading(true)
    setUploadError(null)
    const formData = new FormData()
    formData.append('file', file)
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (data.url) { onUpdate(task.id, 'image_url', data.url) }
      else { setUploadError(data.error || 'Ошибка загрузки') }
    } catch { setUploadError('Ошибка загрузки') }
    finally { setUploading(false) }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFileUpload(file)
  }

  return (
    <div className={`rounded-xl border transition-all duration-200 ${task.is_active ? 'border-[#2a3f5f] bg-[#16213e]' : 'border-[#1a2847] bg-[#0f1929] opacity-60'}`}>
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 cursor-pointer select-none" onClick={() => setExpanded(!expanded)}>
        <GripVertical className="w-4 h-4 text-[#2a3f5f] flex-shrink-0" />
        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
          style={{ background: `linear-gradient(135deg, ${task.button_color}, ${task.button_color}aa)` }}>
          {index + 1}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-white text-sm truncate">{task.title}</div>
          <div className="text-xs text-[#8892a0] truncate">{task.button_url}</div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {saving === task.id && <span className="text-xs text-[#FFD700] animate-pulse">Сохранение...</span>}
          <button onClick={(e) => { e.stopPropagation(); onToggle(task.id, task.is_active) }}
            className={`p-1.5 rounded-lg transition-colors ${task.is_active ? 'text-green-400 hover:bg-green-400/10' : 'text-[#8892a0] hover:bg-white/10'}`}>
            {task.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
          <button onClick={(e) => { e.stopPropagation(); onMoveUp(index) }} disabled={index === 0}
            className="p-1.5 rounded-lg text-[#8892a0] hover:bg-white/10 disabled:opacity-30 transition-colors">
            <ChevronUp className="w-4 h-4" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onMoveDown(index) }} disabled={index === total - 1}
            className="p-1.5 rounded-lg text-[#8892a0] hover:bg-white/10 disabled:opacity-30 transition-colors">
            <ChevronDown className="w-4 h-4" />
          </button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(task.id) }}
            className="p-1.5 rounded-lg text-red-400 hover:bg-red-400/10 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
          <ChevronDown className={`w-4 h-4 text-[#8892a0] transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </div>
      </div>

      {/* Body */}
      {expanded && (
        <div className="px-4 pb-5 space-y-4 border-t border-[#2a3f5f]/50 pt-4">
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Title */}
            <div className="sm:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <Type className="w-3.5 h-3.5" /> Заголовок
              </label>
              <input type="text" value={task.title} onChange={(e) => onUpdate(task.id, 'title', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#FFD700] transition-colors"
                placeholder="Заголовок задания" />
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <AlignLeft className="w-3.5 h-3.5" /> Описание
              </label>
              <textarea value={task.description} onChange={(e) => onUpdate(task.id, 'description', e.target.value)} rows={3}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#FFD700] transition-colors resize-none"
                placeholder="Описание задания для пользователя" />
            </div>

            {/* Image Upload */}
            <div className="sm:col-span-2 space-y-3">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0]">
                <Image className="w-3.5 h-3.5" /> Картинка задания
              </label>
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f) }} />

              {!task.image_url ? (
                <div className="space-y-3">
                  {/* Tabs */}
                  <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(10,22,40,0.6)', border: '1px solid rgba(42,63,95,0.6)' }}>
                    {(['upload', 'url'] as const).map((mode) => (
                      <button key={mode} onClick={() => setImageMode(mode)}
                        className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all"
                        style={{
                          background: imageMode === mode ? 'rgba(255,215,0,0.15)' : 'transparent',
                          color: imageMode === mode ? '#FFD700' : 'rgba(255,255,255,0.4)',
                          border: imageMode === mode ? '1px solid rgba(255,215,0,0.4)' : '1px solid transparent',
                        }}>
                        {mode === 'upload' ? <><Upload className="w-4 h-4" /> Загрузить</> : <><LinkIcon className="w-4 h-4" /> Ссылка</>}
                      </button>
                    ))}
                  </div>

                  {imageMode === 'upload' ? (
                    <div onDrop={handleDrop} onDragOver={(e) => e.preventDefault()}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex flex-col items-center justify-center gap-3 py-8 rounded-2xl border-2 border-dashed cursor-pointer transition-all"
                      style={{ background: 'rgba(15,52,96,0.25)', borderColor: 'rgba(42,63,95,1)' }}
                      onMouseEnter={e => (e.currentTarget.style.borderColor = '#FFD700')}
                      onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(42,63,95,1)')}>
                      {uploading ? (
                        <><div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(255,215,0,0.15)' }}>
                          <div className="w-5 h-5 border-2 border-[#FFD700] border-t-transparent rounded-full animate-spin" /></div>
                          <p className="text-sm text-[#8892a0]">Загружаем...</p></>
                      ) : (
                        <><div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(255,215,0,0.1)' }}>
                          <Upload className="w-5 h-5 text-[#FFD700]" /></div>
                          <div className="text-center">
                            <p className="text-sm font-medium text-white/70">Нажми или перетащи фото</p>
                            <p className="text-xs text-[#8892a0]/60 mt-0.5">JPEG, PNG, WebP — макс. 10 МБ</p>
                          </div></>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input type="url" value={urlInput} onChange={(e) => handleUrlChange(e.target.value)}
                            placeholder="https://example.com/image.jpg"
                            className="w-full pl-4 pr-10 py-3 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none transition-all"
                            style={{ background: 'rgba(15,52,96,0.4)', border: urlStatus === 'ok' ? '1px solid #22c55e' : urlStatus === 'error' ? '1px solid #e94560' : '1px solid rgba(42,63,95,0.8)' }} />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            {urlStatus === 'checking' && <div className="w-4 h-4 border-2 border-[#FFD700] border-t-transparent rounded-full animate-spin" />}
                            {urlStatus === 'ok' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                            {urlStatus === 'error' && <AlertCircle className="w-4 h-4 text-[#e94560]" />}
                          </div>
                        </div>
                        <button onClick={handleUrlApply} disabled={!urlInput.trim() || urlStatus === 'checking'}
                          className="px-4 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
                          style={{ background: 'rgba(255,215,0,0.9)', color: '#1a0f00' }}>
                          Вставить
                        </button>
                      </div>
                      {urlStatus === 'error' && (
                        <p className="text-xs text-[#e94560] flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5" /> Не удалось загрузить изображение.
                        </p>
                      )}
                      {urlInput && urlStatus === 'ok' && (
                        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(34,197,94,0.3)' }}>
                          <div className="flex items-center gap-2 px-3 py-2" style={{ background: 'rgba(34,197,94,0.1)' }}>
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                            <span className="text-xs text-green-400 font-medium">Предпросмотр</span>
                          </div>
                          <img src={urlInput} alt="preview" crossOrigin="anonymous" className="w-full object-cover" style={{ maxHeight: 180 }} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* Image preview + controls */
                <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(15,52,96,0.25)', border: '1px solid rgba(42,63,95,0.8)' }}>
                  <div className="p-4" style={{ background: 'rgba(10,22,40,0.4)' }}>
                    <div className="rounded-xl overflow-hidden mx-auto w-full max-w-md" style={{ height: 180 }}>
                      <img src={task.image_url!} alt="preview"
                        style={{
                          width: '100%', height: '100%',
                          objectFit: (task.image_fit || 'cover') as 'cover' | 'contain' | 'fill',
                          objectPosition: task.image_position || 'center',
                          transform: `scale(${(task.image_scale || 100) / 100})`,
                          transformOrigin: task.image_position || 'center',
                        }} />
                    </div>
                    <div className="flex flex-wrap gap-2 justify-center mt-3">
                      <button onClick={() => { fileInputRef.current?.click() }}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
                        style={{ background: 'rgba(255,215,0,0.2)', border: '1px solid rgba(255,215,0,0.4)', color: '#FFD700' }}>
                        <Upload className="w-4 h-4" /> Заменить файлом
                      </button>
                      <button onClick={() => { onUpdate(task.id, 'image_url', null); setUrlInput(''); setUrlStatus('idle'); if (fileInputRef.current) fileInputRef.current.value = '' }}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
                        style={{ background: 'rgba(233,69,96,0.15)', border: '1px solid rgba(233,69,96,0.3)', color: '#e94560' }}>
                        <X className="w-4 h-4" /> Удалить
                      </button>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="p-4 space-y-4 border-t border-[#2a3f5f]/60">
                    {/* Scale */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-sm font-semibold text-white">Масштаб</label>
                        <span className="text-sm font-bold text-[#FFD700]">{task.image_scale || 100}%</span>
                      </div>
                      <input type="range" min={50} max={200} step={1} value={task.image_scale || 100}
                        onChange={(e) => onUpdate(task.id, 'image_scale', Number(e.target.value))}
                        className="w-full h-2 rounded-full appearance-none cursor-pointer" style={{ accentColor: '#FFD700' }} />
                      <div className="flex gap-1.5 mt-2">
                        {[75, 100, 125, 150].map(v => (
                          <button key={v} onClick={() => onUpdate(task.id, 'image_scale', v)}
                            className="flex-1 py-1.5 rounded-md text-xs font-bold"
                            style={{ background: (task.image_scale || 100) === v ? '#FFD700' : 'rgba(255,255,255,0.05)', color: (task.image_scale || 100) === v ? '#1a0f00' : 'rgba(255,255,255,0.5)' }}>
                            {v}%
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Position */}
                    <div>
                      <label className="text-sm font-semibold text-white block mb-2">Позиция</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {[
                          { label: 'В. лево', value: 'top left' }, { label: 'Верх', value: 'top' }, { label: 'В. право', value: 'top right' },
                          { label: 'Лево', value: 'left' }, { label: 'Центр', value: 'center' }, { label: 'Право', value: 'right' },
                          { label: 'Н. лево', value: 'bottom left' }, { label: 'Низ', value: 'bottom' }, { label: 'Н. право', value: 'bottom right' },
                        ].map((pos) => (
                          <button key={pos.value} onClick={() => onUpdate(task.id, 'image_position', pos.value)}
                            className="py-2 rounded-md text-[11px] font-semibold"
                            style={{ background: (task.image_position || 'center') === pos.value ? '#FFD700' : 'rgba(255,255,255,0.05)', color: (task.image_position || 'center') === pos.value ? '#1a0f00' : 'rgba(255,255,255,0.55)' }}>
                            {pos.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Fit */}
                    <div>
                      <label className="text-sm font-semibold text-white block mb-2">Режим</label>
                      <div className="flex flex-col gap-1.5">
                        {IMAGE_FITS.map((fit) => (
                          <button key={fit.value} onClick={() => onUpdate(task.id, 'image_fit', fit.value)}
                            className="flex items-start gap-3 px-3 py-2.5 rounded-lg text-left"
                            style={{ background: (task.image_fit || 'cover') === fit.value ? 'rgba(255,215,0,0.15)' : 'rgba(255,255,255,0.03)', border: `1px solid ${(task.image_fit || 'cover') === fit.value ? 'rgba(255,215,0,0.5)' : 'rgba(255,255,255,0.06)'}` }}>
                            <div className="w-4 h-4 rounded-full flex-shrink-0 mt-0.5 flex items-center justify-center"
                              style={{ background: (task.image_fit || 'cover') === fit.value ? '#FFD700' : 'transparent', border: (task.image_fit || 'cover') === fit.value ? 'none' : '1.5px solid rgba(255,255,255,0.25)' }}>
                              {(task.image_fit || 'cover') === fit.value && <div className="w-1.5 h-1.5 rounded-full bg-[#1a0f00]" />}
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-white">{fit.label}</p>
                              <p className="text-[11px] text-white/40 mt-0.5">{fit.desc}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
              {uploadError && <p className="text-xs text-red-400 mt-1">{uploadError}</p>}
            </div>

            {/* Button Text */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <Type className="w-3.5 h-3.5" /> Текст кнопки
              </label>
              <input type="text" value={task.button_text} onChange={(e) => onUpdate(task.id, 'button_text', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#FFD700] transition-colors"
                placeholder="Выполнить задание" />
            </div>

            {/* Badge */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <Tag className="w-3.5 h-3.5" /> Бейдж (необязательно)
              </label>
              <input type="text" value={task.badge_text || ''} onChange={(e) => onUpdate(task.id, 'badge_text', e.target.value || null)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#FFD700] transition-colors"
                placeholder="Шаг 1" />
            </div>

            {/* Button URL */}
            <div className="sm:col-span-2">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0] mb-1.5">
                <Link className="w-3.5 h-3.5" /> URL кнопки
              </label>
              <input type="text" value={task.button_url} onChange={(e) => onUpdate(task.id, 'button_url', e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#FFD700] transition-colors"
                placeholder="https://t.me/link1 | https://t.me/link2" />
              {task.button_url.includes('|') && (
                <div className="mt-2 px-3 py-2 rounded-lg text-xs" style={{ background: 'rgba(255,215,0,0.08)', border: '1px solid rgba(255,215,0,0.2)', color: '#FFD700' }}>
                  Рандомизация — {task.button_url.split('|').filter(u => u.trim()).length} ссылок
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
                  <button key={c.value} onClick={() => onUpdate(task.id, 'button_color', c.value)} title={c.label}
                    className="w-8 h-8 rounded-full border-2 transition-all hover:scale-110"
                    style={{ background: c.value, borderColor: task.button_color === c.value ? 'white' : 'transparent' }} />
                ))}
                <input type="color" value={task.button_color} onChange={(e) => onUpdate(task.id, 'button_color', e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" title="Свой цвет" />
                <span className="text-xs text-[#8892a0] font-mono">{task.button_color}</span>
              </div>
            </div>
          </div>

          {/* Verify toggle */}
          <div className="flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer select-none"
            style={{ background: task.is_verify_task ? 'rgba(34,197,94,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${task.is_verify_task ? 'rgba(34,197,94,0.3)' : 'rgba(42,63,95,0.6)'}` }}
            onClick={() => onUpdate(task.id, 'is_verify_task', !task.is_verify_task)}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: task.is_verify_task ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.05)' }}>
                <ShieldCheck className={`w-4 h-4 ${task.is_verify_task ? 'text-green-400' : 'text-[#8892a0]'}`} />
              </div>
              <div>
                <p className={`text-sm font-semibold ${task.is_verify_task ? 'text-white' : 'text-[#8892a0]'}`}>Задание с проверкой</p>
                <p className="text-xs text-[#8892a0]">Кнопка «Я выполнил» с двойной проверкой</p>
              </div>
            </div>
            <div className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0" style={{ background: task.is_verify_task ? '#22c55e' : 'rgba(255,255,255,0.1)' }}>
              <div className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform" style={{ transform: task.is_verify_task ? 'translateX(22px)' : 'translateX(2px)' }} />
            </div>
          </div>

          {/* Push toggle */}
          <div className="flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer select-none"
            style={{ background: task.is_push_task ? 'rgba(168,85,247,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${task.is_push_task ? 'rgba(168,85,247,0.3)' : 'rgba(42,63,95,0.6)'}` }}
            onClick={() => onUpdate(task.id, 'is_push_task', !task.is_push_task)}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: task.is_push_task ? 'rgba(168,85,247,0.2)' : 'rgba(255,255,255,0.05)' }}>
                <Bell className={`w-4 h-4 ${task.is_push_task ? 'text-purple-400' : 'text-[#8892a0]'}`} />
              </div>
              <div>
                <p className={`text-sm font-semibold ${task.is_push_task ? 'text-white' : 'text-[#8892a0]'}`}>Push-уведомления</p>
                <p className="text-xs text-[#8892a0]">Запрашивает разрешение на уведомления</p>
              </div>
            </div>
            <div className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0" style={{ background: task.is_push_task ? '#a855f7' : 'rgba(255,255,255,0.1)' }}>
              <div className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform" style={{ transform: task.is_push_task ? 'translateX(22px)' : 'translateX(2px)' }} />
            </div>
          </div>

          {/* Timer */}
          <div className="rounded-xl border border-[#2a3f5f]/60 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 cursor-pointer select-none"
              style={{ background: task.timer_enabled ? 'rgba(255,215,0,0.06)' : 'rgba(255,255,255,0.02)' }}
              onClick={() => onUpdate(task.id, 'timer_enabled', !task.timer_enabled)}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: task.timer_enabled ? 'rgba(255,215,0,0.2)' : 'rgba(255,255,255,0.05)' }}>
                  <Timer className={`w-4 h-4 ${task.timer_enabled ? 'text-[#FFD700]' : 'text-[#8892a0]'}`} />
                </div>
                <div>
                  <p className={`text-sm font-semibold ${task.timer_enabled ? 'text-white' : 'text-[#8892a0]'}`}>Таймер ожидания</p>
                  <p className="text-xs text-[#8892a0]">Кнопка «Далее» появится после истечения</p>
                </div>
              </div>
              <div className="relative w-11 h-6 rounded-full transition-colors flex-shrink-0" style={{ background: task.timer_enabled ? '#FFD700' : 'rgba(255,255,255,0.1)' }}>
                <div className="absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform" style={{ transform: task.timer_enabled ? 'translateX(22px)' : 'translateX(2px)' }} />
              </div>
            </div>
            {task.timer_enabled && (
              <div className="px-4 pb-4 pt-3 border-t border-[#2a3f5f]/40">
                <label className="text-xs font-medium text-[#8892a0] mb-3 block">
                  Длительность: <span className="text-[#FFD700] font-bold">{task.timer_seconds} сек</span>
                </label>
                <div className="flex items-center gap-3">
                  <input type="range" min={5} max={120} step={5} value={task.timer_seconds}
                    onChange={(e) => onUpdate(task.id, 'timer_seconds', e.target.value)}
                    className="flex-1 h-2 rounded-full appearance-none cursor-pointer" style={{ accentColor: '#FFD700' }}
                    onClick={(e) => e.stopPropagation()} />
                  <input type="number" min={5} max={120} value={task.timer_seconds}
                    onChange={(e) => onUpdate(task.id, 'timer_seconds', e.target.value)}
                    className="w-16 px-2 py-1.5 rounded-lg bg-[#0f3460] border border-[#2a3f5f] text-white text-sm text-center focus:outline-none focus:border-[#FFD700]"
                    onClick={(e) => e.stopPropagation()} />
                  <span className="text-xs text-[#8892a0]">сек</span>
                </div>
                <div className="flex gap-2 mt-3 flex-wrap">
                  {[10, 15, 20, 30, 60].map((sec) => (
                    <button key={sec} onClick={(e) => { e.stopPropagation(); onUpdate(task.id, 'timer_seconds', sec) }}
                      className="px-3 py-1 rounded-lg text-xs font-medium transition-all"
                      style={{ background: task.timer_seconds === sec ? 'rgba(255,215,0,0.2)' : 'rgba(255,255,255,0.05)', border: `1px solid ${task.timer_seconds === sec ? 'rgba(255,215,0,0.5)' : 'rgba(255,255,255,0.08)'}`, color: task.timer_seconds === sec ? '#FFD700' : '#8892a0' }}>
                      {sec}с
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── BrawlTasksEditor ──────────────────────────────────────────────────────────
export default function BrawlTasksEditor() {
  const [tasks, setTasks] = useState<BrawlTask[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const saveTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  useEffect(() => { loadTasks() }, [])

  const loadTasks = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/brawl-tasks')
      const data = await res.json()
      if (Array.isArray(data)) setTasks(data)
    } catch { /* silent */ } finally { setLoading(false) }
  }

  const saveTask = async (task: BrawlTask) => {
    setSaving(task.id)
    try {
      await fetch(`/api/brawl-tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task),
      })
    } catch { /* silent */ } finally { setSaving(null) }
  }

  const scheduleSave = (updated: BrawlTask) => {
    if (saveTimers.current[updated.id]) clearTimeout(saveTimers.current[updated.id])
    saveTimers.current[updated.id] = setTimeout(() => saveTask(updated), 900)
  }

  const handleUpdate = (id: string, field: keyof BrawlTask, value: string | boolean | number | null) => {
    setTasks(prev => {
      const next = prev.map(t => t.id === id ? { ...t, [field]: value } : t)
      const updated = next.find(t => t.id === id)
      if (updated) scheduleSave(updated)
      return next
    })
  }

  const handleToggle = async (id: string, current: boolean) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, is_active: !current } : t))
    await fetch(`/api/brawl-tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !current }),
    })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Удалить задание?')) return
    setTasks(prev => prev.filter(t => t.id !== id))
    await fetch(`/api/brawl-tasks/${id}`, { method: 'DELETE' })
  }

  const handleMoveUp = async (index: number) => {
    if (index === 0) return
    const next = [...tasks]
    ;[next[index - 1], next[index]] = [next[index], next[index - 1]]
    const updated = next.map((t, i) => ({ ...t, position: i + 1 }))
    setTasks(updated)
    await Promise.all(updated.slice(index - 1, index + 1).map(t =>
      fetch(`/api/brawl-tasks/${t.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ position: t.position }) })
    ))
  }

  const handleMoveDown = async (index: number) => {
    if (index === tasks.length - 1) return
    const next = [...tasks]
    ;[next[index], next[index + 1]] = [next[index + 1], next[index]]
    const updated = next.map((t, i) => ({ ...t, position: i + 1 }))
    setTasks(updated)
    await Promise.all(updated.slice(index, index + 2).map(t =>
      fetch(`/api/brawl-tasks/${t.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ position: t.position }) })
    ))
  }

  const handleAddTask = async () => {
    try {
      const res = await fetch('/api/brawl-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Новое задание',
          description: '',
          button_text: 'Выполнить задание',
          button_url: '',
          button_color: '#FFD700',
          is_active: true,
          timer_enabled: false,
          timer_seconds: 30,
          is_push_task: false,
          is_verify_task: false,
        }),
      })
      const data = await res.json()
      if (data?.id) setTasks(prev => [...prev, data])
    } catch { /* silent */ }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-[#FFD700] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">Задания Brawl Pass</h2>
          <p className="text-sm text-[#8892a0] mt-1">Управление заданиями для страницы /brawl</p>
        </div>
        <button onClick={handleAddTask}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all active:scale-95"
          style={{ background: 'linear-gradient(135deg, #FFD700, #FF8C00)', color: '#1a0f00', boxShadow: '0 4px 16px rgba(255,215,0,0.35)' }}>
          <Plus className="w-4 h-4" />
          Добавить задание
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="text-center py-16 text-[#8892a0] border-2 border-dashed border-[#2a3f5f] rounded-2xl">
          <Save className="w-10 h-10 mx-auto mb-3 opacity-20" />
          <p>Заданий пока нет. Нажми «Добавить задание» чтобы создать первое.</p>
        </div>
      ) : (
        tasks.map((task, index) => (
          <TaskCard
            key={task.id} task={task} index={index} total={tasks.length}
            onUpdate={handleUpdate} onDelete={handleDelete}
            onMoveUp={handleMoveUp} onMoveDown={handleMoveDown}
            onToggle={handleToggle} saving={saving}
          />
        ))
      )}
    </div>
  )
}
