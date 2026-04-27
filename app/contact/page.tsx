import Link from 'next/link'
import type { Metadata } from 'next'
import { Mail, Clock, MessageSquare, AlertCircle } from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'

export const metadata: Metadata = {
  title: 'Контакты — VAULT',
  description:
    'Свяжитесь с редакцией VAULT: сообщите о неработающем промокоде, предложите тему гайда или задайте вопрос о Standoff 2.',
}

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <SiteHeader />

      <section className="bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 md:py-14">
          <nav aria-label="Хлебные крошки" className="mb-4 text-xs text-slate-500">
            <ol className="flex items-center gap-1.5">
              <li><Link href="/hrc" className="hover:text-blue-600">Главная</Link></li>
              <li className="text-slate-400">/</li>
              <li className="text-slate-700">Контакты</li>
            </ol>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-medium mb-3">
            <MessageSquare className="h-3.5 w-3.5" />
            Обратная связь
          </span>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
            Связаться с редакцией
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-2xl">
            Мы отвечаем на все письма — будь то жалоба на нерабочий код, идея
            для гайда или сотрудничество. Стараемся возвращаться с ответом в
            течение суток.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-10 md:py-14 w-full flex-1">
        <div className="grid gap-5 sm:grid-cols-3 mb-10">
          <ContactCard
            icon={<Mail className="h-5 w-5 text-blue-600" />}
            title="Email"
            value="admin@lampcourse.click"
            sub="Основной канал связи"
            href="mailto:admin@lampcourse.click"
          />
          <ContactCard
            icon={<Clock className="h-5 w-5 text-blue-600" />}
            title="Время ответа"
            value="до 24 часов"
            sub="Пн–Вс, GMT+3"
          />
          <ContactCard
            icon={<AlertCircle className="h-5 w-5 text-blue-600" />}
            title="Сломан код?"
            value="напишите ID кода"
            sub="Перепроверим за день"
          />
        </div>

        <form
          className="rounded-lg bg-white border border-slate-200 p-6 md:p-8 mb-8"
          action="mailto:admin@lampcourse.click"
          method="post"
          encType="text/plain"
        >
          <h2 className="text-xl font-bold text-slate-900 mb-1">
            Форма обратной связи
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Все поля обязательны. После отправки вы получите ответ на
            указанный email.
          </p>
          <div className="space-y-4">
            <Field label="Как к вам обращаться">
              <input
                type="text"
                name="name"
                placeholder="Имя или ник"
                required
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </Field>
            <Field label="Email для ответа">
              <input
                type="email"
                name="email"
                placeholder="example@mail.ru"
                required
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              />
            </Field>
            <Field label="Тема">
              <select
                name="topic"
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
              >
                <option>Промокод не работает</option>
                <option>Предложить тему гайда</option>
                <option>Сообщить об ошибке на сайте</option>
                <option>Сотрудничество и реклама</option>
                <option>Другое</option>
              </select>
            </Field>
            <Field label="Сообщение">
              <textarea
                name="message"
                placeholder="Опишите ситуацию подробно. Если речь про промокод — укажите ID кода и что пишет игра при активации."
                rows={5}
                required
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-y"
              />
            </Field>
          </div>
          <button
            type="submit"
            className="mt-5 inline-flex items-center justify-center rounded-md bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Отправить сообщение
          </button>
          <p className="mt-3 text-xs text-slate-500">
            Отправляя форму, вы соглашаетесь с{' '}
            <Link
              href="/privacy"
              className="text-blue-600 hover:text-blue-700 underline"
            >
              политикой конфиденциальности
            </Link>
            .
          </p>
        </form>

        <div className="rounded-lg bg-slate-50 border border-slate-200 p-5 text-sm text-slate-700">
          Не любите формы? Напишите напрямую на{' '}
          <a
            href="mailto:admin@lampcourse.click"
            className="font-medium text-blue-600 hover:text-blue-700"
          >
            admin@lampcourse.click
          </a>
          . В письме укажите тему сразу в первой строке — это ускоряет ответ.
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

function ContactCard({
  icon,
  title,
  value,
  sub,
  href,
}: {
  icon: React.ReactNode
  title: string
  value: string
  sub: string
  href?: string
}) {
  const inner = (
    <>
      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-50 mb-3">
        {icon}
      </div>
      <div className="text-xs text-slate-500 mb-1">{title}</div>
      <div className="text-sm font-semibold text-slate-900">{value}</div>
      <div className="text-xs text-slate-500 mt-0.5">{sub}</div>
    </>
  )
  return href ? (
    <a
      href={href}
      className="block rounded-lg border border-slate-200 bg-white p-5 hover:shadow-md hover:border-slate-300 transition-all"
    >
      {inner}
    </a>
  ) : (
    <div className="rounded-lg border border-slate-200 bg-white p-5">{inner}</div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-slate-700 mb-1.5">
        {label}
      </span>
      {children}
    </label>
  )
}
