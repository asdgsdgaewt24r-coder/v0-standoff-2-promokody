'use client'

import { useEffect, useRef, useState } from 'react'
import {
  Plus, Trash2, GripVertical, Eye, EyeOff, Save, Bell, ShieldCheck,
  ChevronUp, ChevronDown, Image, Link, Type, Palette, Tag, AlignLeft, Timer,
  Upload, X, LinkIcon, AlertCircle, CheckCircle2
} from 'lucide-react'

interface SubTask {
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
      img.onload = () => {
        setUrlStatus('ok')
        onUpdate(task.id, 'image_url', val.trim())
      }
      img.onerror = () => setUrlStatus('error')
      img.src = val.trim()
    }, 600)
  }

  const handleUrlApply = () => {
    if (!urlInput.trim()) return
    setUrlStatus('checking')
    const img = new window.Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      setUrlStatus('ok')
      onUpdate(task.id, 'image_url', urlInput.trim())
    }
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
      if (data.url) {
        onUpdate(task.id, 'image_url', data.url)
      } else {
        setUploadError(data.error || 'Ошибка загрузки')
      }
    } catch {
      setUploadError('Ошибка загрузки')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFileUpload(file)
  }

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

            {/* Image Upload */}
            <div className="sm:col-span-2 space-y-3">
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#8892a0]">
                <Image className="w-3.5 h-3.5" /> Картинка задания
              </label>

              {/* Hidden file input — always mounted so ref is stable */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileUpload(f) }}
              />

              {!task.image_url ? (
                /* ── Mode tabs + Drop zone / URL input ── */
                <div className="space-y-3">
                  {/* Tabs */}
                  <div className="flex gap-1 p-1 rounded-xl" style={{ background: 'rgba(10,22,40,0.6)', border: '1px solid rgba(42,63,95,0.6)' }}>
                    <button
                      onClick={() => setImageMode('upload')}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all"
                      style={{
                        background: imageMode === 'upload' ? 'rgba(255,107,53,0.2)' : 'transparent',
                        color: imageMode === 'upload' ? '#ff6b35' : 'rgba(255,255,255,0.4)',
                        border: imageMode === 'upload' ? '1px solid rgba(255,107,53,0.4)' : '1px solid transparent',
                      }}
                    >
                      <Upload className="w-4 h-4" /> Загрузить файл
                    </button>
                    <button
                      onClick={() => setImageMode('url')}
                      className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-semibold transition-all"
                      style={{
                        background: imageMode === 'url' ? 'rgba(255,107,53,0.2)' : 'transparent',
                        color: imageMode === 'url' ? '#ff6b35' : 'rgba(255,255,255,0.4)',
                        border: imageMode === 'url' ? '1px solid rgba(255,107,53,0.4)' : '1px solid transparent',
                      }}
                    >
                      <LinkIcon className="w-4 h-4" /> Ссылка на фото
                    </button>
                  </div>

                  {imageMode === 'upload' ? (
                    /* ── Drop zone ── */
                    <div
                      onDrop={handleDrop}
                      onDragOver={(e) => e.preventDefault()}
                      onClick={() => fileInputRef.current?.click()}
                      className="flex flex-col items-center justify-center gap-3 py-8 rounded-2xl border-2 border-dashed cursor-pointer transition-all group"
                      style={{ background: 'rgba(15,52,96,0.25)', borderColor: 'rgba(42,63,95,1)' }}
                      onMouseEnter={e => (e.currentTarget.style.borderColor = '#ff6b35')}
                      onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(42,63,95,1)')}
                    >
                      {uploading ? (
                        <>
                          <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ background: 'rgba(255,107,53,0.15)' }}>
                            <div className="w-5 h-5 border-2 border-[#ff6b35] border-t-transparent rounded-full animate-spin" />
                          </div>
                          <p className="text-sm text-[#8892a0]">Загружаем...</p>
                        </>
                      ) : (
                        <>
                          <div className="w-10 h-10 rounded-2xl flex items-center justify-center transition-all" style={{ background: 'rgba(255,107,53,0.1)' }}>
                            <Upload className="w-5 h-5 text-[#ff6b35]" />
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-medium text-white/70">Нажми или перетащи фото</p>
                            <p className="text-xs text-[#8892a0]/60 mt-0.5">JPEG, PNG, WebP, GIF — макс. 10 МБ</p>
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    /* ── URL input ── */
                    <div className="space-y-3">
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type="url"
                            value={urlInput}
                            onChange={(e) => handleUrlChange(e.target.value)}
                            placeholder="https://example.com/image.jpg"
                            className="w-full pl-4 pr-10 py-3 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none transition-all"
                            style={{
                              background: 'rgba(15,52,96,0.4)',
                              border: urlStatus === 'ok'
                                ? '1px solid #22c55e'
                                : urlStatus === 'error'
                                  ? '1px solid #e94560'
                                  : '1px solid rgba(42,63,95,0.8)',
                            }}
                          />
                          <div className="absolute right-3 top-1/2 -translate-y-1/2">
                            {urlStatus === 'checking' && (
                              <div className="w-4 h-4 border-2 border-[#ff6b35] border-t-transparent rounded-full animate-spin" />
                            )}
                            {urlStatus === 'ok' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                            {urlStatus === 'error' && <AlertCircle className="w-4 h-4 text-[#e94560]" />}
                          </div>
                        </div>
                        <button
                          onClick={handleUrlApply}
                          disabled={!urlInput.trim() || urlStatus === 'checking'}
                          className="px-4 py-3 rounded-xl text-sm font-bold transition-all disabled:opacity-40"
                          style={{ background: 'rgba(255,107,53,0.9)', color: '#fff' }}
                        >
                          Вставить
                        </button>
                      </div>

                      {urlStatus === 'error' && (
                        <p className="text-xs text-[#e94560] flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5" />
                          Не удалось загрузить изображение по этой ссылке. Проверь URL.
                        </p>
                      )}

                      {/* Live mini-preview */}
                      {urlInput && urlStatus === 'ok' && (
                        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(34,197,94,0.3)' }}>
                          <div className="flex items-center gap-2 px-3 py-2" style={{ background: 'rgba(34,197,94,0.1)' }}>
                            <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                            <span className="text-xs text-green-400 font-medium">Предпросмотр</span>
                          </div>
                          <img
                            src={urlInput}
                            alt="preview"
                            crossOrigin="anonymous"
                            className="w-full object-cover"
                            style={{ maxHeight: 180 }}
                          />
                        </div>
                      )}

                      <p className="text-xs text-white/30">
                        Ссылка будет проверена автоматически. После успешной проверки фото появится в задании.
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* ── Editor + Preview ── */
                <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(15,52,96,0.25)', border: '1px solid rgba(42,63,95,0.8)' }}>
                  <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-0">

                    {/* ═══ LEFT: Big preview ═══ */}
                    <div className="p-4 lg:p-6 flex flex-col gap-3 min-w-0" style={{ background: 'rgba(10,22,40,0.4)' }}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">Как увидит пользователь</span>
                        <span className="text-[10px] text-white/40">Превью обновляется в реальном времени</span>
                      </div>

                      {/* Big preview card — mimics real task card */}
                      <div className="rounded-2xl overflow-hidden mx-auto w-full max-w-md" style={{ background: '#0d2137', border: '1px solid rgba(255,255,255,0.06)' }}>
                        {/* Image */}
                        <div className="relative w-full overflow-hidden" style={{ height: 200 }}>
                          <img
                            src={task.image_url}
                            alt="preview"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: (task.image_fit || 'cover') as 'cover' | 'contain' | 'fill',
                              objectPosition: task.image_position || 'center',
                              transform: `scale(${(task.image_scale || 100) / 100})`,
                              transformOrigin: task.image_position || 'center',
                              transition: 'all 0.15s ease',
                            }}
                          />
                          {task.badge_text && (
                            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-bold" style={{ background: 'rgba(0,0,0,0.7)', color: '#fff' }}>
                              {task.badge_text}
                            </div>
                          )}
                        </div>
                        {/* Content */}
                        <div className="p-4 space-y-2">
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ background: 'rgba(255,107,53,0.15)', color: '#ff6b35' }}>
                            <Tag className="w-2.5 h-2.5" />
                            Шаг 1
                          </div>
                          <h3 className="text-base font-bold text-white truncate">{task.title || 'Название задания'}</h3>
                          <p className="text-xs text-white/60 line-clamp-2">{task.description || 'Описание задания появится тут'}</p>
                          <button
                            className="w-full mt-2 py-2.5 rounded-xl text-sm font-bold transition-all"
                            style={{ background: task.button_color || '#ff6b35', color: '#fff' }}
                          >
                            {task.button_text || 'Кнопка действия'}
                          </button>
                        </div>
                      </div>

                      {/* Action buttons under preview */}
                      <div className="flex flex-wrap gap-2 justify-center mt-1">
                        <button
                          onClick={() => { onUpdate(task.id, 'image_url', null); setUrlInput(''); setUrlStatus('idle'); setImageMode('upload'); if (fileInputRef.current) fileInputRef.current.value = '' }}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:scale-105"
                          style={{ background: 'rgba(255,107,53,0.2)', border: '1px solid rgba(255,107,53,0.4)', color: '#ff6b35' }}
                        >
                          <Upload className="w-4 h-4" /> Заменить файлом
                        </button>
                        <button
                          onClick={() => { onUpdate(task.id, 'image_url', null); setUrlInput(''); setUrlStatus('idle'); setImageMode('url'); if (fileInputRef.current) fileInputRef.current.value = '' }}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:scale-105"
                          style={{ background: 'rgba(255,107,53,0.2)', border: '1px solid rgba(255,107,53,0.4)', color: '#ff6b35' }}
                        >
                          <LinkIcon className="w-4 h-4" /> Заменить ссылкой
                        </button>
                        <button
                          onClick={() => { onUpdate(task.id, 'image_url', null); setUrlInput(''); setUrlStatus('idle'); if (fileInputRef.current) fileInputRef.current.value = '' }}
                          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:scale-105"
                          style={{ background: 'rgba(233,69,96,0.15)', border: '1px solid rgba(233,69,96,0.3)', color: '#e94560' }}
                        >
                          <X className="w-4 h-4" /> Удалить
                        </button>
                      </div>
                    </div>

                    {/* ═══ RIGHT: Controls ═══ */}
                    <div className="p-4 lg:p-5 space-y-5 lg:border-l border-t lg:border-t-0" style={{ borderColor: 'rgba(42,63,95,0.8)' }}>

                      {/* Scale */}
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <label className="text-sm font-semibold text-white">Масштаб</label>
                          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md" style={{ background: 'rgba(255,107,53,0.15)' }}>
                            <span className="text-sm font-bold tabular-nums" style={{ color: '#ff6b35' }}>{task.image_scale || 100}%</span>
                          </div>
                        </div>
                        <input
                          type="range" min={50} max={200} step={1}
                          value={task.image_scale || 100}
                          onChange={(e) => onUpdate(task.id, 'image_scale', Number(e.target.value))}
                          className="w-full h-2 rounded-full appearance-none cursor-pointer"
                          style={{ accentColor: '#ff6b35' }}
                        />
                        <div className="flex gap-1.5 mt-2">
                          {[75, 100, 125, 150].map(v => {
                            const active = (task.image_scale || 100) === v
                            return (
                              <button
                                key={v}
                                onClick={() => onUpdate(task.id, 'image_scale', v)}
                                className="flex-1 py-1.5 rounded-md text-xs font-bold transition-all"
                                style={{
                                  background: active ? '#ff6b35' : 'rgba(255,255,255,0.05)',
                                  color: active ? '#fff' : 'rgba(255,255,255,0.5)',
                                }}
                              >{v}%</button>
                            )
                          })}
                        </div>
                      </div>

                      {/* Position — human labels */}
                      <div>
                        <label className="text-sm font-semibold text-white block mb-2.5">Позиция на картинке</label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { label: 'В. лево', value: 'top left' },
                            { label: 'Верх', value: 'top' },
                            { label: 'В. право', value: 'top right' },
                            { label: 'Лево', value: 'left' },
                            { label: 'Центр', value: 'center' },
                            { label: 'Право', value: 'right' },
                            { label: 'Н. лево', value: 'bottom left' },
                            { label: 'Низ', value: 'bottom' },
                            { label: 'Н. право', value: 'bottom right' },
                          ].map((pos) => {
                            const active = (task.image_position || 'center') === pos.value
                            return (
                              <button
                                key={pos.value}
                                onClick={() => onUpdate(task.id, 'image_position', pos.value)}
                                className="py-2 rounded-md text-[11px] font-semibold transition-all"
                                style={{
                                  background: active ? '#ff6b35' : 'rgba(255,255,255,0.05)',
                                  color: active ? '#fff' : 'rgba(255,255,255,0.55)',
                                }}
                              >{pos.label}</button>
                            )
                          })}
                        </div>
                      </div>

                      {/* Fit mode */}
                      <div>
                        <label className="text-sm font-semibold text-white block mb-2.5">Режим отображения</label>
                        <div className="flex flex-col gap-1.5">
                          {IMAGE_FITS.map((fit) => {
                            const active = (task.image_fit || 'cover') === fit.value
                            return (
                              <button
                                key={fit.value}
                                onClick={() => onUpdate(task.id, 'image_fit', fit.value)}
                                className="flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-all"
                                style={{
                                  background: active ? 'rgba(255,107,53,0.15)' : 'rgba(255,255,255,0.03)',
                                  border: `1px solid ${active ? 'rgba(255,107,53,0.5)' : 'rgba(255,255,255,0.06)'}`,
                                }}
                              >
                                <div className="w-4 h-4 rounded-full flex-shrink-0 mt-0.5 flex items-center justify-center" style={{ background: active ? '#ff6b35' : 'transparent', border: active ? 'none' : '1.5px solid rgba(255,255,255,0.25)' }}>
                                  {active && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold" style={{ color: active ? '#fff' : 'rgba(255,255,255,0.75)' }}>{fit.label}</p>
                                  <p className="text-[11px] mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{fit.desc}</p>
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {uploadError && (
                <p className="text-xs text-red-400 mt-1">{uploadError}</p>
              )}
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
      const res = await fetch('/api/sub-tasks')
      const data = await res.json()
      setTasks(Array.isArray(data) ? data : [])
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }

  const saveTask = async (task: SubTask) => {
    setSaving(task.id)
    try {
      await fetch(`/api/sub-tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          image_url: task.image_url,
          image_position: task.image_position,
          image_scale: task.image_scale,
          image_fit: task.image_fit,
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
        }),
      })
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
      await fetch(`/api/sub-tasks/${id}`, { method: 'DELETE' })
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch {
      // silent
    }
  }

  const handleMoveUp = async (index: number) => {
    if (index === 0) return
    const newTasks = [...tasks]
    ;[newTasks[index - 1], newTasks[index]] = [newTasks[index], newTasks[index - 1]]
    const updated = newTasks.map((t, i) => ({ ...t, position: i + 1 }))
    setTasks(updated)

    await Promise.all(
      updated.slice(index - 1, index + 1).map((t) =>
        fetch(`/api/sub-tasks/${t.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ position: t.position }),
        })
      )
    )
  }

  const handleMoveDown = async (index: number) => {
    if (index === tasks.length - 1) return
    const newTasks = [...tasks]
    ;[newTasks[index], newTasks[index + 1]] = [newTasks[index + 1], newTasks[index]]
    const updated = newTasks.map((t, i) => ({ ...t, position: i + 1 }))
    setTasks(updated)

    await Promise.all(
      updated.slice(index, index + 2).map((t) =>
        fetch(`/api/sub-tasks/${t.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ position: t.position }),
        })
      )
    )
  }

  const handleAdd = async () => {
    try {
      const maxPos = tasks.length > 0 ? Math.max(...tasks.map((t) => t.position)) : 0
      const res = await fetch('/api/sub-tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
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
          image_url: null,
          image_position: 'center',
          image_scale: 100,
          image_fit: 'cover',
        }),
      })
      const data = await res.json()
      if (data?.id) setTasks((prev) => [...prev, data])
    } catch {
      // silent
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
