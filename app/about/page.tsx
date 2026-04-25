import Link from 'next/link'
import type { Metadata } from 'next'
import {
  Target,
  ShieldCheck,
  Users,
  ClipboardCheck,
  Newspaper,
  Tag,
} from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'

export const metadata: Metadata = {
  title: 'О проекте — SO2Guide',
  description:
    'SO2Guide — независимый портал о Standoff 2: рабочие промокоды, разборы патчей и тактические гайды. Кто мы, как работаем и почему доверяют именно нам.',
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <SiteHeader />

      <section className="bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 md:py-14">
          <nav aria-label="Хлебные крошки" className="mb-4 text-xs text-slate-500">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/hrc" className="hover:text-blue-600">Главная</Link>
              </li>
              <li className="text-slate-400">/</li>
              <li className="text-slate-700">О проекте</li>
            </ol>
          </nav>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
            О портале SO2Guide
          </h1>
          <p className="mt-3 text-base md:text-lg text-slate-600 leading-relaxed max-w-2xl">
            Независимый информационный ресурс о игре Standoff 2 на домене{' '}
            <span className="font-medium text-slate-700">tulagid.ru</span>. Мы
            пишем, проверяем коды и держим базу актуальной для тех, кто
            играет каждый день.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-4xl px-4 sm:px-6 py-10 md:py-14 w-full flex-1">
        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Зачем мы это делаем</h2>
          <p className="text-base text-slate-700 leading-relaxed">
            Standoff 2 — одна из самых популярных мобильных шутеров в России,
            но информация о промокодах, тактиках и обновлениях разбросана по
            десяткам Telegram-каналов, форумов и YouTube-роликов. Найти
            проверенный код или внятный гайд бывает сложнее, чем добраться
            до ранга &laquo;Феникс&raquo;. Мы решаем эту проблему: один сайт, всё
            проверено, без подписок и кликбейта.
          </p>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 mb-5">Принципы работы</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Principle
              icon={<ClipboardCheck className="h-5 w-5 text-blue-600" />}
              title="Каждый код проверяем сами"
              text="Перед публикацией промокод проходит активацию на тестовом аккаунте редактора. Не работает — не публикуем."
            />
            <Principle
              icon={<Target className="h-5 w-5 text-blue-600" />}
              title="Только Standoff 2"
              text="Мы не пишем про другие шутеры или мобильные игры. Узкая специализация даёт глубину, которой нет у общих игровых порталов."
            />
            <Principle
              icon={<ShieldCheck className="h-5 w-5 text-blue-600" />}
              title="Без регистрации"
              text="Чтобы получить код или прочитать гайд, не нужно создавать аккаунт, подписываться на канал или вводить почту."
            />
            <Principle
              icon={<Users className="h-5 w-5 text-blue-600" />}
              title="Открытость"
              text="Если код перестал работать — пометим его как истёкший. Если ошиблись — поправим публично, а не молча удалим."
            />
          </div>
        </section>

        <section className="mb-12 grid gap-5 sm:grid-cols-3">
          <Stat icon={<Tag className="h-4 w-4" />} value="14+" label="промокодов в каталоге" />
          <Stat icon={<Newspaper className="h-4 w-4" />} value="8" label="разборов обновлений" />
          <Stat icon={<Target className="h-4 w-4" />} value="10" label="тактических гайдов" />
        </section>

        <section className="rounded-lg bg-slate-50 border border-slate-200 p-6 md:p-8 mb-10">
          <h2 className="text-xl font-bold text-slate-900 mb-3">
            Юридическая чистота
          </h2>
          <p className="text-sm md:text-base text-slate-700 leading-relaxed mb-3">
            SO2Guide не аффилирован с компанией Axlebolt Ltd. — разработчиком
            и издателем Standoff 2. Все упомянутые товарные знаки, скриншоты
            и игровые элементы принадлежат их законным владельцам. Сайт
            является фанатским ресурсом и существует на правах добросовестного
            использования информации в некоммерческих целях.
          </p>
          <p className="text-sm md:text-base text-slate-700 leading-relaxed">
            Возрастное ограничение: 0+. Мы не размещаем материалы со ставками,
            торговлей внутриигровыми предметами за реальные деньги, обходом
            системных правил игры или использованием стороннего ПО.
          </p>
        </section>

        <div className="flex flex-wrap gap-2 text-sm">
          <Link
            href="/contact"
            className="inline-flex items-center rounded-md bg-blue-600 px-4 py-2 text-white font-medium hover:bg-blue-700 transition-colors"
          >
            Связаться с редакцией
          </Link>
          <Link
            href="/faq"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-slate-900 font-medium hover:bg-slate-50 transition-colors"
          >
            Частые вопросы
          </Link>
          <Link
            href="/hrc/promo"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-slate-900 font-medium hover:bg-slate-50 transition-colors"
          >
            Каталог промокодов
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}

function Principle({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode
  title: string
  text: string
}) {
  return (
    <div className="rounded-lg bg-white border border-slate-200 p-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-50 mb-3">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-slate-900 mb-1.5">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{text}</p>
    </div>
  )
}

function Stat({
  icon,
  value,
  label,
}: {
  icon: React.ReactNode
  value: string
  label: string
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2 text-blue-600 mb-2">{icon}</div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-sm text-slate-600 mt-0.5">{label}</div>
    </div>
  )
}
