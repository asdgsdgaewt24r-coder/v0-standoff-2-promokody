'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Users, MessageCircle, Shield, ChevronRight } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

export default function LandingPromo() {
  const [agreed, setAgreed] = useState(false)
  const { trackClick } = useAnalytics('promo')

  return (
    <div className="min-h-screen bg-white text-gray-900">

      {/* Header */}
      <header className="border-b border-gray-200 bg-white sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-sm">
              S2
            </div>
            <div>
              <span className="text-sm sm:text-base font-semibold text-gray-900">Standoff 2 Сообщество</span>
              <p className="text-xs text-gray-400 hidden sm:block leading-none">Информационный портал</p>
            </div>
          </div>
          <a href="/admin" className="text-xs text-gray-400 hover:text-gray-600 transition">
            Вход
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-blue-50 to-white py-10 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="max-w-xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-4 text-balance">
              Сообщество игроков Standoff&nbsp;2
            </h1>
            <p className="text-gray-600 text-base sm:text-lg mb-8 text-pretty leading-relaxed">
              Присоединяйтесь к нашему Telegram-каналу. Новости, гайды и информация о промокодах.
            </p>

            {/* CTA Card */}
            <div className="bg-white rounded-2xl shadow-md border border-gray-200 p-5 sm:p-7 text-left">
              <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4">
                Подписаться на канал
              </h2>

              <ul className="space-y-3 mb-5">
                {[
                  'Новости и обновления игры',
                  'Гайды и советы от опытных игроков',
                  'Информация о промокодах от разработчиков',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-700 text-sm sm:text-base">{item}</span>
                  </li>
                ))}
              </ul>

              <label className="flex items-start gap-2.5 mb-5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-0.5 flex-shrink-0"
                />
                <span className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Я согласен с{' '}
                  <Link href="/privacy" className="text-blue-600 hover:underline">
                    политикой конфиденциальности
                  </Link>{' '}
                  и{' '}
                  <Link href="/terms" className="text-blue-600 hover:underline">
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
                className={`w-full flex items-center justify-center gap-2 px-5 py-4 rounded-xl font-semibold text-white text-base transition active:scale-95 ${
                  agreed ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                Перейти в Telegram
                <ChevronRight className="w-5 h-5" />
              </a>

              <p className="text-xs text-gray-400 mt-3 text-center">
                Бесплатная подписка. Отписаться можно в любой момент.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-8 sm:mb-12 text-balance">
            Что вы получите
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {[
              {
                icon: MessageCircle,
                title: 'Актуальная информация',
                desc: 'Новости сразу после официальных анонсов',
              },
              {
                icon: Users,
                title: 'Живое сообщество',
                desc: 'Более 10 000 активных участников',
              },
              {
                icon: Shield,
                title: 'Проверенная информация',
                desc: 'Только данные из официальных источников',
              },
            ].map((f, i) => (
              <div key={i} className="flex sm:flex-col items-start sm:items-center gap-4 p-5 sm:p-6 bg-gray-50 rounded-xl sm:text-center">
                <div className="w-11 h-11 flex-shrink-0 bg-blue-100 rounded-full flex items-center justify-center">
                  <f.icon className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base">{f.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-10 sm:py-14 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
            {[
              { value: '10K+', label: 'Подписчиков' },
              { value: '500+', label: 'Публикаций' },
              { value: '2+', label: 'Года работы' },
              { value: '24/7', label: 'Онлайн' },
            ].map((s, i) => (
              <div key={i}>
                <p className="text-2xl sm:text-4xl font-bold text-blue-600">{s.value}</p>
                <p className="text-gray-500 text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-8 sm:mb-12 text-balance">
            Отзывы участников
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {[
              { name: 'Александр', text: 'Отличный канал! Всегда узнаю о новых обновлениях первым. Рекомендую.', date: '2 дня назад' },
              { name: 'Мария', text: 'Благодаря гайдам быстро разобралась в игре. Очень полезно для новичков.', date: '5 дней назад' },
              { name: 'Дмитрий', text: 'Подписан уже год. Информация всегда актуальная и проверенная.', date: '1 неделю назад' },
            ].map((r, i) => (
              <div key={i} className="bg-gray-50 rounded-xl p-5 border border-gray-200">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-600 font-semibold text-sm">{r.name[0]}</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{r.name}</p>
                    <p className="text-xs text-gray-400">{r.date}</p>
                  </div>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 sm:py-16 bg-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 text-balance">
            Присоединяйтесь к сообществу
          </h2>
          <p className="text-blue-100 mb-7 text-sm sm:text-base text-pretty">
            Подпишитесь на наш Telegram-канал и будьте в курсе всех событий игры
          </p>
          <a
            href="/go"
            className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-white text-blue-600 font-semibold rounded-xl hover:bg-blue-50 transition active:scale-95 w-full sm:w-auto"
          >
            Подписаться бесплатно
            <ChevronRight className="w-5 h-5" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-10 sm:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-sm">
                  S2
                </div>
                <span className="font-semibold text-white text-sm">Standoff 2 Сообщество</span>
              </div>
              <p className="text-xs leading-relaxed">
                Информационный портал для игроков Standoff 2. Не является официальным ресурсом Axlebolt.
              </p>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3 text-sm">Правовая информация</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/privacy" className="hover:text-white transition">
                    Политика конфиденциальности
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:text-white transition">
                    Условия использования
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-3 text-sm">Контакты</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="mailto:support@standoff2codes.ru" className="hover:text-white transition">
                    support@standoff2codes.ru
                  </a>
                </li>
                <li>
                  <a href="https://t.me/standoff2codes" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">
                    @standoff2codes
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-6 text-center text-xs">
            <p>© 2024 Standoff 2 Сообщество. Все права защищены.</p>
            <p className="mt-1 text-gray-600">
              Standoff 2 — торговая марка Axlebolt. Сайт не связан с Axlebolt.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
