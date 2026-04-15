'use client'

import { useState, useEffect, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Copy, Trash2, ExternalLink, Plus, Link2, TrendingUp } from 'lucide-react'

interface ShortLink {
  id: number
  code: string
  target_url: string
  label: string
  clicks: number
  created_at: string
}

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

export default function LinkShortener() {
  const [links, setLinks] = useState<ShortLink[]>([])
  const [loading, setLoading] = useState(true)
  const [targetUrl, setTargetUrl] = useState('')
  const [label, setLabel] = useState('')
  const [creating, setCreating] = useState(false)
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const supabase = useMemo(() => createClient(), [])

  const load = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('short_links')
      .select('*')
      .order('created_at', { ascending: false })
    if (data) setLinks(data)
    setLoading(false)
  }

  useEffect(() => { load() }, [supabase]) // eslint-disable-line react-hooks/exhaustive-deps

  const create = async () => {
    if (!targetUrl.trim()) return
    setCreating(true)
    try {
      let code = generateCode()
      // retry on collision — use maybeSingle() so missing row returns null without error
      for (let i = 0; i < 5; i++) {
        const { data: existing } = await supabase
          .from('short_links')
          .select('id')
          .eq('code', code)
          .maybeSingle()
        if (!existing) break
        code = generateCode()
      }

      const { error } = await supabase.from('short_links').insert([{
        code,
        target_url: targetUrl.trim(),
        label: label.trim(),
      }])

      if (!error) {
        setTargetUrl('')
        setLabel('')
        await load()
      }
    } finally {
      setCreating(false)
    }
  }

  const remove = async (id: number) => {
    setDeletingId(id)
    await supabase.from('short_links').delete().eq('id', id)
    setLinks(prev => prev.filter(l => l.id !== id))
    setDeletingId(null)
  }

  const copy = (link: ShortLink) => {
    const url = `${window.location.origin}/go/${link.code}`
    navigator.clipboard.writeText(url)
    setCopiedId(link.id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const totalClicks = links.reduce((sum, l) => sum + l.clicks, 0)

  return (
    <div className="space-y-6">
      {/* Header stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#0f3460] border border-[#2a3f5f] rounded-xl p-4">
          <div className="text-[#8892a0] text-xs mb-1">Всего ссылок</div>
          <div className="text-white text-2xl font-bold">{links.length}</div>
        </div>
        <div className="bg-[#0f3460] border border-[#2a3f5f] rounded-xl p-4">
          <div className="text-[#8892a0] text-xs mb-1">Всего переходов</div>
          <div className="text-2xl font-bold" style={{ color: '#ff6b35' }}>{totalClicks}</div>
        </div>
      </div>

      {/* Create form */}
      <div className="bg-[#0f3460] border border-[#2a3f5f] rounded-xl p-5 space-y-3">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Plus className="w-4 h-4" style={{ color: '#ff6b35' }} />
          Создать ссылку
        </h3>

        {/* Quick landing shortcuts */}
        <div className="flex flex-wrap gap-2">
          <span className="text-xs text-[#8892a0] self-center">Быстро:</span>
          {[
            { label: 'Промо', path: '/promo' },
            { label: 'Нож', path: '/knife' },
            { label: 'Нож 2', path: '/knife2' },
            { label: 'Landl', path: '/landl' },
          ].map(({ label: l, path }) => (
            <button
              key={path}
              type="button"
              onClick={() => {
                setTargetUrl(`${window.location.origin}${path}`)
                setLabel(l)
              }}
              className="px-3 py-1 rounded-lg text-xs font-semibold border border-[#2a3f5f] text-[#8892a0] hover:border-[#ff6b35] hover:text-white transition-colors"
            >
              {l}
            </button>
          ))}
        </div>

        <input
          type="text"
          placeholder="Название (необязательно)"
          value={label}
          onChange={e => setLabel(e.target.value)}
          className="w-full bg-[#16213e] border border-[#2a3f5f] rounded-lg px-4 py-2.5 text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] transition-colors"
        />
        <input
          type="url"
          placeholder="https://example.com/long-url..."
          value={targetUrl}
          onChange={e => setTargetUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && create()}
          className="w-full bg-[#16213e] border border-[#2a3f5f] rounded-lg px-4 py-2.5 text-white text-sm placeholder-[#8892a0] focus:outline-none focus:border-[#ff6b35] transition-colors"
        />
        <button
          onClick={create}
          disabled={creating || !targetUrl.trim()}
          className="w-full py-2.5 rounded-lg font-semibold text-white text-sm transition-opacity disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}
        >
          {creating ? 'Создаю...' : 'Сгенерировать ссылку'}
        </button>
      </div>

      {/* Links list */}
      <div className="space-y-3">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Link2 className="w-4 h-4" style={{ color: '#ff6b35' }} />
          Ваши ссылки
        </h3>

        {loading ? (
          <div className="text-center text-[#8892a0] py-8 text-sm">Загрузка...</div>
        ) : links.length === 0 ? (
          <div className="text-center text-[#8892a0] py-8 text-sm">Ссылок пока нет</div>
        ) : (
          links.map(link => (
            <div
              key={link.id}
              className="bg-[#0f3460] border border-[#2a3f5f] rounded-xl p-4 space-y-3"
            >
              {/* Top row */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  {link.label && (
                    <div className="text-white font-semibold text-sm mb-1 truncate">{link.label}</div>
                  )}
                  <div className="flex items-center gap-2">
                    <span
                      className="text-sm font-mono font-bold px-2 py-0.5 rounded"
                      style={{ color: '#ff6b35', background: 'rgba(255,107,53,0.1)' }}
                    >
                      /go/{link.code}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-[#8892a0]">
                      <TrendingUp className="w-3 h-3" />
                      {link.clicks} переходов
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => copy(link)}
                    title="Скопировать ссылку"
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#2a3f5f] transition-colors hover:border-[#ff6b35]"
                  >
                    {copiedId === link.id
                      ? <span className="text-green-400 text-xs font-bold">OK</span>
                      : <Copy className="w-3.5 h-3.5 text-[#8892a0]" />
                    }
                  </button>
                  <a
                    href={link.target_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Открыть оригинал"
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#2a3f5f] transition-colors hover:border-[#ff6b35]"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#8892a0]" />
                  </a>
                  <button
                    onClick={() => remove(link.id)}
                    disabled={deletingId === link.id}
                    title="Удалить"
                    className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#2a3f5f] transition-colors hover:border-red-500 disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-[#8892a0]" />
                  </button>
                </div>
              </div>

              {/* Target URL */}
              <div className="text-xs text-[#8892a0] truncate border-t border-[#2a3f5f] pt-2">
                {link.target_url}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
