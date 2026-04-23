import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeft, Users, BookOpen, Gamepad2, Shield } from 'lucide-react'

export const metadata: Metadata = {
  title: 'О портале — GamePortal',
  description: 'Информация об игровом портале GamePortal. Миссия, команда и принципы работы.',
}

export default function AboutPage() {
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
        <h1 className="text-3xl font-black mb-2">О портале</h1>
        <p className="text-[#64748b] mb-10">Независимый информационный ресурс для геймеров</p>

        <div className="grid sm:grid-cols-2 gap-5 mb-10">
          {[
            { icon: Gamepad2, title: 'Игровой контент', desc: 'Публикуем актуальные материалы о мобильных играх: тактики, гайды, обзоры новых обновлений и советы для игроков разного уровня.' },
            { icon: Users, title: 'Сообщество', desc: 'Объединяем игроков вокруг общих интересов. Открытый канал с активной аудиторией и регулярными публикациями.' },
            { icon: BookOpen, title: 'Обучение', desc: 'Разборы механик, пошаговые инструкции и аналитика помогают игрокам развиваться и достигать лучших результатов.' },
            { icon: Shield, title: 'Безопасность', desc: 'Все материалы носят исключительно информационный характер. Мы не продаём товары и не собираем персональные данные.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm">
              <div className="w-9 h-9 bg-[#eff6ff] rounded-xl flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-[#3b82f6]" />
              </div>
              <h2 className="font-bold mb-2">{title}</h2>
              <p className="text-sm text-[#64748b] leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm">
          <h2 className="font-bold mb-3">Наша миссия</h2>
          <p className="text-[#475569] leading-relaxed mb-4">
            GamePortal создан в 2026 году как независимая площадка для игрового сообщества.
            Мы не аффилированы ни с одним разработчиком игр и не представляем их интересы.
            Весь контент создаётся энтузиастами для энтузиастов.
          </p>
          <p className="text-[#475569] leading-relaxed">
            Возрастное ограничение сайта: 0+. Мы приветствуем читателей всех возрастов
            и стремимся поддерживать доброжелательную и безопасную атмосферу.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap gap-3 text-sm">
          <Link href="/contact" className="text-[#3b82f6] hover:underline">Контакты</Link>
          <span className="text-[#e2e8f0]">·</span>
          <Link href="/faq" className="text-[#3b82f6] hover:underline">Частые вопросы</Link>
          <span className="text-[#e2e8f0]">·</span>
          <Link href="/privacy" className="text-[#3b82f6] hover:underline">Политика конфиденциальности</Link>
          <span className="text-[#e2e8f0]">·</span>
          <Link href="/terms" className="text-[#3b82f6] hover:underline">Условия использования</Link>
        </div>
      </main>
    </div>
  )
}
