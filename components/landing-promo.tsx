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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-lg">
              S2
            </div>
            <div>
              <span className="text-lg font-semibold text-gray-900">Standoff 2 Сообщество</span>
              <p className="text-xs text-gray-500">Информационный портал</p>
            </div>
          </div>
          <a
            href="/admin"
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            Вход
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-b from-blue-50 to-white py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-6">
              Сообщество игроков Standoff 2
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-8 leading-relaxed">
              Присоединяйтесь к нашему Telegram-каналу. Делимся актуальной информацией, 
              обсуждаем обновления игры и помогаем новичкам освоиться.
            </p>
            
            <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 sm:p-8 max-w-lg mx-auto">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Подписаться на канал
              </h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-start gap-3 text-left">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Новости и обновления игры</span>
                </div>
                <div className="flex items-start gap-3 text-left">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Гайды и советы от опытных игроков</span>
                </div>
                <div className="flex items-start gap-3 text-left">
                  <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <span className="text-gray-700">Информация о промокодах от разработчиков</span>
                </div>
              </div>

              <label className="flex items-start gap-3 mb-6 cursor-pointer text-left">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 mt-0.5"
                />
                <span className="text-sm text-gray-600">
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
                className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-semibold text-white transition-all ${
                  agreed
                    ? 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
                    : 'bg-gray-400 cursor-not-allowed'
                }`}
              >
                Перейти в Telegram
                <ChevronRight className="w-5 h-5" />
              </a>

              <p className="text-xs text-gray-500 mt-4 text-center">
                Бесплатная подписка. Отписаться можно в любой момент.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-12">
            Что вы получите
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Актуальная информация
              </h3>
              <p className="text-gray-600">
                Публикуем новости об обновлениях игры сразу после официальных анонсов
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Живое сообщество
              </h3>
              <p className="text-gray-600">
                Более 10 000 активных участников. Обсуждения, советы и поддержка
              </p>
            </div>

            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Проверенная информация
              </h3>
              <p className="text-gray-600">
                Только достоверные данные из официальных источников
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl sm:text-4xl font-bold text-blue-600">10K+</p>
              <p className="text-gray-600 mt-1">Подписчиков</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-bold text-blue-600">500+</p>
              <p className="text-gray-600 mt-1">Публикаций</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-bold text-blue-600">2+</p>
              <p className="text-gray-600 mt-1">Года работы</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-bold text-blue-600">24/7</p>
              <p className="text-gray-600 mt-1">Онлайн</p>
            </div>
          </div>
        </div>
      </section>

      {/* Reviews Section */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-center text-gray-900 mb-12">
            Отзывы участников
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: 'Александр',
                text: 'Отличный канал! Всегда узнаю о новых обновлениях первым. Рекомендую всем игрокам.',
                date: '2 дня назад',
              },
              {
                name: 'Мария',
                text: 'Благодаря гайдам из канала быстро разобралась в игре. Очень полезно для новичков.',
                date: '5 дней назад',
              },
              {
                name: 'Дмитрий',
                text: 'Подписан уже год. Информация всегда актуальная и проверенная. Спасибо админам!',
                date: '1 неделю назад',
              },
            ].map((review, i) => (
              <div
                key={i}
                className="bg-gray-50 rounded-lg p-6 border border-gray-200"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-blue-600 font-semibold">
                      {review.name[0]}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{review.name}</p>
                    <p className="text-sm text-gray-500">{review.date}</p>
                  </div>
                </div>
                <p className="text-gray-700">{review.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-blue-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">
            Присоединяйтесь к сообществу
          </h2>
          <p className="text-blue-100 mb-8 text-lg">
            Подпишитесь на наш Telegram-канал и будьте в курсе всех событий игры
          </p>
          <a
            href="/go"
            className="inline-flex items-center gap-2 px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-blue-50 transition-colors"
          >
            Подписаться бесплатно
            <ChevronRight className="w-5 h-5" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white">
                  S2
                </div>
                <span className="text-lg font-semibold text-white">Standoff 2 Сообщество</span>
              </div>
              <p className="text-sm">
                Информационный портал для игроков Standoff 2. 
                Не является официальным ресурсом Axlebolt.
              </p>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Правовая информация</h4>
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
              <h4 className="text-white font-semibold mb-4">Контакты</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  Email:{' '}
                  <a href="mailto:support@standoff2codes.ru" className="hover:text-white transition-colors">
                    support@standoff2codes.ru
                  </a>
                </li>
                <li>
                  Telegram:{' '}
                  <a href="https://t.me/standoff2codes" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                    @standoff2codes
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>
              © 2024 Standoff 2 Сообщество. Все права защищены.
            </p>
            <p className="mt-2 text-xs">
              Standoff 2 является зарегистрированной торговой маркой Axlebolt. 
              Данный сайт не связан с Axlebolt и не является официальным ресурсом.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
