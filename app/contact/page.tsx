import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeft, Mail, Clock, MessageSquare } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Контакты — GamePortal',
  description: 'Свяжитесь с командой GamePortal. Мы готовы ответить на ваши вопросы.',
}

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a]">
      <header className="border-b border-[#e2e8f0] bg-white px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-sm text-[#64748b] hover:text-[#0f172a] transition-colors">
            <ArrowLeft className="w-4 h-4" />
            На главную
          </Link>
          <span className="text-sm font-semibold">GamePortal</span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-black mb-2">Контакты</h1>
        <p className="text-[#64748b] mb-10">Мы на связи и готовы ответить на ваши вопросы</p>

        <div className="grid sm:grid-cols-3 gap-5 mb-10">
          {[
            { icon: Mail, title: 'Email', value: 'info@gameportal.site', sub: 'Для общих вопросов' },
            { icon: Clock, title: 'Время ответа', value: 'до 24 часов', sub: 'В рабочие дни' },
            { icon: MessageSquare, title: 'Обратная связь', value: 'Всегда открыты', sub: 'Предложения и отзывы' },
          ].map(({ icon: Icon, title, value, sub }) => (
            <div key={title} className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm text-center">
              <div className="w-9 h-9 bg-[#eff6ff] rounded-xl flex items-center justify-center mx-auto mb-3">
                <Icon className="w-5 h-5 text-[#3b82f6]" />
              </div>
              <div className="text-xs text-[#94a3b8] mb-1">{title}</div>
              <div className="font-bold text-sm">{value}</div>
              <div className="text-xs text-[#64748b] mt-1">{sub}</div>
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm mb-8">
          <h2 className="font-bold mb-4">Написать нам</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1 text-[#374151]">Ваше имя</label>
              <input
                type="text"
                placeholder="Иван Иванов"
                className="w-full border border-[#e2e8f0] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#3b82f6] transition-colors bg-[#f8fafc]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-[#374151]">Email</label>
              <input
                type="email"
                placeholder="your@email.com"
                className="w-full border border-[#e2e8f0] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#3b82f6] transition-colors bg-[#f8fafc]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-[#374151]">Сообщение</label>
              <textarea
                placeholder="Ваш вопрос или предложение..."
                rows={4}
                className="w-full border border-[#e2e8f0] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[#3b82f6] transition-colors bg-[#f8fafc] resize-none"
              />
            </div>
            <button
              type="button"
              className="w-full py-3 rounded-xl bg-[#3b82f6] text-white font-bold text-sm hover:opacity-90 transition-opacity"
            >
              Отправить сообщение
            </button>
          </div>
          <p className="text-xs text-[#94a3b8] mt-3">
            Отправляя форму, вы соглашаетесь с{' '}
            <Link href="/privacy" className="underline hover:text-[#64748b]">политикой конфиденциальности</Link>.
          </p>
        </div>

        <div className="text-center text-sm text-[#64748b]">
          Также вы можете написать нам напрямую:{' '}
          <a href="mailto:info@gameportal.site" className="text-[#3b82f6] hover:underline font-medium">
            info@gameportal.site
          </a>
        </div>
      </main>
    </div>
  )
}
