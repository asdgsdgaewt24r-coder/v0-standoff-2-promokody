'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Users, Zap, Shield, ChevronRight, Star, Trophy, Flame } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

export default function LandingLandl() {
  const [agreed, setAgreed] = useState(false)
  const { trackClick } = useAnalytics('landl')

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white">

      {/* Header */}
      <header className="border-b border-[#1e1e1e] bg-[#0d0d0d]/95 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm" style={{ background: 'linear-gradient(135deg, #f5a623, #e8870a)' }}>
              S2
            </div>
            <div>
              <span className="text-sm sm:text-base font-semibold text-white">Standoff 2 Hub</span>
              <p className="text-xs text-[#666] hidden sm:block leading-none">Игровой портал</p>
            </div>
          </div>
          <a href="/admin" className="text-xs text-[#555] hover:text-[#f5a623] transition-colors">
            Вход
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative py-12 sm:py-20 overflow-hidden">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full opacity-10" style={{ background: 'radial-gradient(ellipse, #f5a623, transparent 70%)' }} />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6">
          <div className="max-w-xl mx-auto text-center">

            {/* Badge */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#f5a623]/30 bg-[#f5a623]/10 text-[#f5a623] text-xs font-semibold mb-6">
              <Flame className="w-3.5 h-3.5" />
              Лучший Telegram-канал по Standoff 2
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4 text-balance">
              Всё о{' '}
              <span style={{ color: '#f5a623' }}>Standoff&nbsp;2</span>{' '}
              в одном месте
            </h1>
            <p className="text-[#999] text-base sm:text-lg mb-8 text-pretty leading-relaxed">
              Гайды, новости, ивенты и актуальная информация для игроков. Подпишись и будь на шаг впереди.
            </p>

            {/* CTA Card */}
            <div className="rounded-2xl border border-[#1e1e1e] bg-[#141414] p-5 sm:p-7 text-left shadow-xl">
              <h2 className="text-lg sm:text-xl font-bold text-white mb-4">
                Подписаться на канал
              </h2>

              <ul className="space-y-3 mb-5">
                {[
                  'Новости и обновления сразу после анонса',
                  'Топовые гайды от опытных игроков',
                  'Информация об ивентах и наградах',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: '#f5a623' }} />
                    <span className="text-[#ccc] text-sm sm:text-base">{item}</span>
                  </li>
                ))}
              </ul>

              <label className="flex items-start gap-2.5 mb-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="w-5 h-5 rounded border-[#333] mt-0.5 flex-shrink-0 accent-[#f5a623]"
                />
                <span className="text-xs sm:text-sm text-[#666] leading-relaxed">
                  Я согласен с{' '}
                  <Link href="/privacy" className="hover:underline" style={{ color: '#f5a623' }}>
                    политикой конфиденциальности
                  </Link>{' '}
                  и{' '}
                  <Link href="/terms" className="hover:underline" style={{ color: '#f5a623' }}>
                    условиями использования
                  </Link>
                </span>
              </label>

              <a
                href={agreed ? '/go' : '#'}
                onClick={(e) => {
                  if (!agreed) {
                    e.preventDefault()
                    alert('Пожалуйста, примите условия использования')
                  } else {
                    trackClick()
                  }
                }}
                className="w-full flex items-center justify-center gap-2 px-5 py-4 rounded-xl font-bold text-sm sm:text-base transition active:scale-95"
                style={{
                  background: agreed ? 'linear-gradient(135deg, #f5a623, #e8870a)' : '#1e1e1e',
                  color: agreed ? '#0d0d0d' : '#555',
                  cursor: agreed ? 'pointer' : 'not-allowed',
                  boxShadow: agreed ? '0 8px 24px rgba(245, 166, 35, 0.3)' : 'none',
                }}
              >
                Перейти в Telegram
                <ChevronRight className="w-5 h-5" />
              </a>

              <p className="text-xs text-[#555] mt-3 text-center">
                Бесплатная подписка. Отписаться можно в любой момент.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 sm:py-16 border-t border-[#1e1e1e]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2 text-balance">
            Что внутри канала
          </h2>
          <p className="text-center text-[#666] text-sm mb-8 sm:mb-12">Только полезный контент для настоящих игроков</p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {[
              {
                icon: Zap,
                title: 'Горячие новости',
                desc: 'Обновления, патчи и анонсы сразу после выхода',
              },
              {
                icon: Trophy,
                title: 'Гайды и тактики',
                desc: 'Разборы карт, оружия и стратегий от топ-игроков',
              },
              {
                icon: Shield,
                title: 'Ивенты и награды',
                desc: 'Информация о временных событиях и призах',
              },
            ].map((f, i) => (
              <div key={i} className="flex sm:flex-col items-start sm:items-center gap-4 p-5 sm:p-6 rounded-xl border border-[#1e1e1e] bg-[#141414] sm:text-center">
                <div className="w-11 h-11 flex-shrink-0 rounded-full flex items-center justify-center" style={{ background: 'rgba(245,166,35,0.12)' }}>
                  <f.icon className="w-5 h-5" style={{ color: '#f5a623' }} />
                </div>
                <div>
                  <h3 className="font-bold text-white mb-1 text-sm sm:text-base">{f.title}</h3>
                  <p className="text-[#666] text-sm leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-10 sm:py-14 border-t border-[#1e1e1e]" style={{ background: '#111' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { value: '15K+', label: 'Подписчиков' },
              { value: '800+', label: 'Публикаций' },
              { value: '3+', label: 'Года работы' },
              { value: '24/7', label: 'Онлайн' },
            ].map((s, i) => (
              <div key={i}>
                <p className="text-2xl sm:text-4xl font-bold" style={{ color: '#f5a623' }}>{s.value}</p>
                <p className="text-[#666] text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-12 sm:py-16 border-t border-[#1e1e1e]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-2 text-balance">
            Отзывы участников
          </h2>
          <div className="flex items-center justify-center gap-1 mb-8 sm:mb-12">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-4 h-4 fill-current" style={{ color: '#f5a623' }} />
            ))}
            <span className="text-[#666] text-sm ml-2">5.0 на основе отзывов</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {[
              { name: 'Никита', text: 'Лучший канал по Standoff! Всегда узнаю о новых патчах первым среди друзей.', date: '3 дня назад' },
              { name: 'Алина', text: 'Гайды реально помогают. За неделю поднялась в рейтинге на несколько уровней.', date: '6 дней назад' },
              { name: 'Тимур', text: 'Подписан больше года. Качество контента только растёт, авторы молодцы!', date: '2 недели назад' },
            ].map((r, i) => (
              <div key={i} className="rounded-xl p-5 border border-[#1e1e1e] bg-[#141414]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-sm" style={{ background: 'rgba(245,166,35,0.15)', color: '#f5a623' }}>
                    {r.name[0]}
                  </div>
                  <div>
                    <p className="font-semibold text-white text-sm">{r.name}</p>
                    <p className="text-xs text-[#555]">{r.date}</p>
                  </div>
                  <div className="ml-auto flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-current" style={{ color: '#f5a623' }} />
                    ))}
                  </div>
                </div>
                <p className="text-[#888] text-sm leading-relaxed">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 sm:py-16 border-t border-[#1e1e1e]" style={{ background: 'linear-gradient(135deg, #1a1200, #0d0d0d)' }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 text-balance">
            Вступай в сообщество сейчас
          </h2>
          <p className="text-[#888] mb-7 text-sm sm:text-base text-pretty">
            Тысячи игроков уже подписаны. Не отставай — следи за всем в реальном времени.
          </p>
          <a
            href="/go"
            className="inline-flex items-center justify-center gap-2 px-7 py-4 font-bold rounded-xl transition active:scale-95 w-full sm:w-auto text-sm sm:text-base"
            style={{ background: 'linear-gradient(135deg, #f5a623, #e8870a)', color: '#0d0d0d', boxShadow: '0 8px 32px rgba(245,166,35,0.3)' }}
          >
            Подписаться бесплатно
            <ChevronRight className="w-5 h-5" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1e1e1e] bg-[#0a0a0a] text-[#555] py-10 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center font-bold text-[#0d0d0d] text-sm" style={{ background: 'linear-gradient(135deg, #f5a623, #e8870a)' }}>
                  S2
                </div>
                <span className="font-semibold text-white text-sm">Standoff 2 Hub</span>
              </div>
              <p className="text-xs leading-relaxed">
                Информационный портал для игроков Standoff 2. Не является официальным ресурсом Axlebolt.
              </p>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3 text-sm">Правовая информация</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors">
                    Политика конфиденциальности
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Условия использования
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3 text-sm">Контакты</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="mailto:support@standoff2codes.ru" className="hover:text-white transition-colors">
                    support@standoff2codes.ru
                  </a>
                </li>
                <li>
                  <a href="https://t.me/standoff2codes" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                    @standoff2codes
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[#1a1a1a] pt-6 text-center text-xs">
            <p>© 2024 Standoff 2 Hub. Все права защищены.</p>
            <p className="mt-1 text-[#3a3a3a]">
              Standoff 2 — торговая марка Axlebolt. Сайт не связан с Axlebolt.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
