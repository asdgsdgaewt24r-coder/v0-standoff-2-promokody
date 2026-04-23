'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ExternalLink, ArrowLeft, Users, BookOpen, Gamepad2 } from 'lucide-react'

export default function GoPage() {
  const [url, setUrl] = useState('https://t.me/global_news_so2')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/site-settings')
        const data = await res.json()
        if (data?.redirect_url) setUrl(data.redirect_url)
      } catch {
        // keep default
      } finally {
        setReady(true)
      }
    }
    load()
  }, [])

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a]">
      {/* Header */}
      <header className="border-b border-[#e2e8f0] bg-white px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
            <ArrowLeft className="w-4 h-4" />
            На главную
          </Link>
          <span className="text-sm font-semibold text-[#0f172a]">GamePortal</span>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-12">
        {/* Info block */}
        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-8 shadow-sm mb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-[#eff6ff] rounded-xl flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-[#3b82f6]" />
            </div>
            <div>
              <div className="font-bold text-lg">Игровое сообщество</div>
              <div className="text-sm text-[#64748b]">Открытый информационный канал</div>
            </div>
          </div>

          <p className="text-[#475569] leading-relaxed mb-6">
            Вы переходите к материалам игрового сообщества GamePortal. Канал содержит актуальные
            гайды, тактики и новости мобильного гейминга. Все материалы носят исключительно
            информационный характер.
          </p>

          <div className="grid grid-cols-3 gap-3 mb-6">
            {[
              { icon: Users, label: 'Сообщество', sub: 'Открытый доступ' },
              { icon: BookOpen, label: 'Гайды', sub: 'Регулярные обновления' },
              { icon: Gamepad2, label: 'Контент', sub: 'Мобильные игры' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="bg-[#f8fafc] rounded-xl p-3 text-center">
                <Icon className="w-5 h-5 text-[#3b82f6] mx-auto mb-1" />
                <div className="text-xs font-semibold">{label}</div>
                <div className="text-[10px] text-[#94a3b8]">{sub}</div>
              </div>
            ))}
          </div>

          {ready ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-bold text-sm transition-opacity hover:opacity-90 bg-[#3b82f6] text-white"
            >
              <ExternalLink className="w-4 h-4" />
              Перейти к материалам
            </a>
          ) : (
            <div className="w-full py-3.5 rounded-xl bg-[#e2e8f0] animate-pulse" />
          )}
        </div>

        {/* Disclaimer */}
        <p className="text-center text-xs text-[#94a3b8] leading-relaxed px-4">
          Ресурс носит информационный характер. Переходя по ссылке, вы покидаете сайт GamePortal
          и переходите на внешний ресурс. Возрастное ограничение: 0+.{' '}
          <Link href="/privacy" className="underline hover:text-[#64748b]">Политика конфиденциальности</Link>
          {' · '}
          <Link href="/terms" className="underline hover:text-[#64748b]">Условия использования</Link>
        </p>
      </main>
    </div>
  )
}
