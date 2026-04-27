import Link from 'next/link'
import type { Metadata } from 'next'
import { ShieldCheck } from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'

export const metadata: Metadata = {
  title: 'Политика конфиденциальности — VAULT',
  description:
    'Что мы делаем с данными посетителей lampcourse.click: какие сведения собираем, для чего и как защищаем.',
}

const SECTIONS: Array<{ heading: string; body: React.ReactNode }> = [
  {
    heading: '1. Общие положения',
    body: (
      <>
        <p>
          Настоящий документ описывает порядок обработки информации на сайте
          VAULT (домен <strong>lampcourse.click</strong>, далее — «Сайт»). Заходя
          на любую страницу Сайта, посетитель подтверждает ознакомление с
          положениями настоящей политики и соглашается с ними.
        </p>
      </>
    ),
  },
  {
    heading: '2. Какие сведения мы получаем',
    body: (
      <>
        <p className="mb-3">Сайт автоматически фиксирует ограниченный набор технических данных:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>IP-адрес и user-agent посещающего устройства;</li>
          <li>идентификатор источника перехода (URL, метка yclid, utm-метки);</li>
          <li>время визита и страницы, которые были открыты;</li>
          <li>факт нажатия на кнопку «Показать код» (без привязки к личности);</li>
          <li>cookie-файлы, необходимые для корректной работы интерфейса.</li>
        </ul>
        <p className="mt-3">
          Сайт <em>не запрашивает</em> ФИО, паспортные данные, номер телефона
          или любые другие персональные сведения. Никаких форм регистрации на
          сайте нет. Если посетитель сам пишет нам через форму обратной связи,
          мы получаем только указанные им имя, email и текст обращения.
        </p>
      </>
    ),
  },
  {
    heading: '3. Зачем нам эти данные',
    body: (
      <ul className="list-disc pl-5 space-y-1.5">
        <li>понять, какие промокоды и гайды интересны аудитории;</li>
        <li>оценить эффективность рекламных кампаний (РСЯ Yandex);</li>
        <li>защитить сайт от автоматических парсеров и DDoS-атак;</li>
        <li>отвечать на обращения, поступившие через форму на странице «Контакты».</li>
      </ul>
    ),
  },
  {
    heading: '4. Кому мы передаём данные',
    body: (
      <>
        <p className="mb-2">
          Мы не продаём, не сдаём в аренду и не передаём данные третьим лицам в
          маркетинговых целях. Технические подрядчики, через которых проходит
          трафик и хранится статистика:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>хостинг-провайдер (предоставляет сервер для размещения Сайта);</li>
          <li>системы веб-аналитики (Yandex.Метрика, Google Analytics);</li>
          <li>рекламный кабинет Яндекс.Директ — только агрегированная статистика конверсий.</li>
        </ul>
        <p className="mt-2">
          Все подрядчики обязаны соблюдать собственные политики конфиденциальности
          и применимое законодательство.
        </p>
      </>
    ),
  },
  {
    heading: '5. Cookie',
    body: (
      <p>
        На Сайте используются cookie двух типов: технические (без них сайт не
        работает) и аналитические (для статистики). Вы можете отключить cookie
        в настройках браузера — Сайт продолжит работать, но часть функций
        (например, запоминание уже просмотренного промокода) перестанет быть
        доступной.
      </p>
    ),
  },
  {
    heading: '6. Сроки хранения',
    body: (
      <p>
        Технические логи хранятся не дольше 90 дней. Обращения, поступившие
        через форму обратной связи, хранятся до тех пор, пока это необходимо
        для обработки запроса, после чего удаляются. Если вы хотите, чтобы мы
        удалили ваши данные раньше — напишите на{' '}
        <a
          href="mailto:admin@lampcourse.click"
          className="text-blue-600 hover:text-blue-700 underline"
        >
          admin@lampcourse.click
        </a>
        , удалим в течение 5 рабочих дней.
      </p>
    ),
  },
  {
    heading: '7. Безопасность',
    body: (
      <p>
        Соединение с Сайтом защищено протоколом HTTPS. Доступ к серверу имеет
        ограниченный круг администраторов. Тем не менее, ни один сервис в
        интернете не может гарантировать абсолютную защиту, и Вы пользуетесь
        Сайтом, понимая этот риск.
      </p>
    ),
  },
  {
    heading: '8. Ваши права',
    body: (
      <ul className="list-disc pl-5 space-y-1.5">
        <li>запросить копию хранящихся о вас сведений;</li>
        <li>потребовать исправления некорректных данных;</li>
        <li>отозвать согласие на обработку и попросить удалить данные;</li>
        <li>обратиться в Роскомнадзор при наличии претензий.</li>
      </ul>
    ),
  },
  {
    heading: '9. Изменения политики',
    body: (
      <p>
        Мы можем обновлять текст этого документа. Дата последней редакции
        указана в начале страницы. Если изменения существенные, мы сообщим о
        них в баннере на главной странице минимум за 7 дней до вступления в
        силу.
      </p>
    ),
  },
  {
    heading: '10. Контакты',
    body: (
      <p>
        Вопросы по обработке данных:{' '}
        <a
          href="mailto:admin@lampcourse.click"
          className="text-blue-600 hover:text-blue-700 underline"
        >
          admin@lampcourse.click
        </a>
        . Указывайте в теме письма «Конфиденциальность» — так быстрее ответим.
      </p>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <SiteHeader />

      <section className="bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 md:py-14">
          <nav aria-label="Хлебные крошки" className="mb-4 text-xs text-slate-500">
            <ol className="flex items-center gap-1.5">
              <li><Link href="/hrc" className="hover:text-blue-600">Главная</Link></li>
              <li className="text-slate-400">/</li>
              <li className="text-slate-700">Политика конфиденциальности</li>
            </ol>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-medium mb-3">
            <ShieldCheck className="h-3.5 w-3.5" />
            Юридический документ
          </span>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
            Политика конфиденциальности
          </h1>
          <p className="mt-3 text-sm text-slate-500">
            Последнее обновление: 15 апреля 2026 года · версия 2.1
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10 md:py-14 w-full flex-1">
        <div className="space-y-8">
          {SECTIONS.map((s) => (
            <section
              key={s.heading}
              className="border-b border-slate-200 pb-8 last:border-b-0"
            >
              <h2 className="text-lg md:text-xl font-bold text-slate-900 mb-3">
                {s.heading}
              </h2>
              <div className="text-sm md:text-base text-slate-700 leading-relaxed space-y-2">
                {s.body}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-2 text-sm">
          <Link
            href="/terms"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-slate-900 font-medium hover:bg-slate-50 transition-colors"
          >
            Пользовательское соглашение
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-slate-900 font-medium hover:bg-slate-50 transition-colors"
          >
            Связаться с редакцией
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
