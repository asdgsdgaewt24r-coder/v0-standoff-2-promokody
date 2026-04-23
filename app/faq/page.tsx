import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeft } from 'lucide-react'

export const metadata: Metadata = {
  title: 'Частые вопросы — GamePortal',
  description: 'Ответы на частые вопросы о портале GamePortal.',
}

const QUESTIONS = [
  {
    q: 'Что такое GamePortal?',
    a: 'GamePortal — независимый информационный ресурс для любителей мобильных игр. Мы публикуем гайды, тактики, советы и новости игрового сообщества.',
  },
  {
    q: 'Вы являетесь официальным ресурсом какой-либо игры?',
    a: 'Нет. GamePortal — независимый портал, не аффилированный ни с одним разработчиком или издателем игр. Все материалы созданы участниками сообщества.',
  },
  {
    q: 'Бесплатный ли доступ к материалам?',
    a: 'Да, все материалы GamePortal находятся в открытом доступе и не требуют оплаты или регистрации.',
  },
  {
    q: 'Как связаться с командой портала?',
    a: 'Напишите нам на email info@gameportal.site или воспользуйтесь формой обратной связи на странице Контакты. Мы отвечаем в течение 24 часов.',
  },
  {
    q: 'Какое возрастное ограничение у сайта?',
    a: 'Сайт имеет возрастное ограничение 0+. Весь контент подходит для аудитории любого возраста.',
  },
  {
    q: 'Собираете ли вы персональные данные?',
    a: 'Мы используем только стандартную веб-аналитику (счётчики посещаемости). Мы не собираем и не храним личные данные пользователей. Подробнее — в политике конфиденциальности.',
  },
  {
    q: 'Как предложить материал для публикации?',
    a: 'Свяжитесь с нами через форму на странице Контакты с описанием вашего материала. Мы рассматриваем все предложения.',
  },
  {
    q: 'Продаёте ли вы товары или услуги?',
    a: 'Нет. GamePortal не осуществляет продажу товаров или услуг. Ресурс носит исключительно информационный характер.',
  },
]

export default function FaqPage() {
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
        <h1 className="text-3xl font-black mb-2">Частые вопросы</h1>
        <p className="text-[#64748b] mb-10">Ответы на самые распространённые вопросы о портале</p>

        <div className="space-y-4">
          {QUESTIONS.map(({ q, a }) => (
            <div key={q} className="bg-white border border-[#e2e8f0] rounded-2xl p-6 shadow-sm">
              <h2 className="font-bold mb-2 text-[#0f172a]">{q}</h2>
              <p className="text-sm text-[#475569] leading-relaxed">{a}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <p className="text-[#64748b] text-sm mb-3">Не нашли ответ на свой вопрос?</p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#3b82f6] text-white font-bold text-sm hover:opacity-90 transition-opacity"
          >
            Написать нам
          </Link>
        </div>
      </main>
    </div>
  )
}
