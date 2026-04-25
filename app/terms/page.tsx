import Link from 'next/link'
import type { Metadata } from 'next'
import { FileText } from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'

export const metadata: Metadata = {
  title: 'Пользовательское соглашение — SO2Guide',
  description:
    'Условия использования информационного портала SO2Guide на домене tulagid.ru: права и обязанности посетителей, ограничения и дисклеймеры.',
}

const SECTIONS: Array<{ heading: string; body: React.ReactNode }> = [
  {
    heading: '1. Что такое это соглашение',
    body: (
      <>
        <p>
          Документ описывает правила пользования сайтом SO2Guide
          (<strong>tulagid.ru</strong>, далее — «Сайт»). Открывая любую
          страницу Сайта, посетитель подтверждает, что прочитал и принял эти
          правила. Если что-то из перечисленного вас не устраивает —
          пожалуйста, не пользуйтесь сайтом.
        </p>
      </>
    ),
  },
  {
    heading: '2. Что такое SO2Guide',
    body: (
      <>
        <p className="mb-3">
          SO2Guide — независимый информационный портал, посвящённый игре{' '}
          <em>Standoff 2</em>. Сайт публикует:
        </p>
        <ul className="list-disc pl-5 space-y-1.5 mb-3">
          <li>каталог промокодов с инструкциями по активации;</li>
          <li>новости и разборы обновлений игры;</li>
          <li>обучающие гайды по тактике, экономике, прицелу и т.д.;</li>
          <li>обзоры маппула, оружия и боевых пропусков.</li>
        </ul>
        <div className="rounded-md bg-blue-50 border border-blue-200 p-4 text-blue-900">
          <strong>Важно:</strong> SO2Guide не является официальным ресурсом
          Standoff 2. Мы не аффилированы с компанией Axlebolt Ltd. — все
          упомянутые товарные знаки и игровые материалы принадлежат их законным
          правообладателям.
        </div>
      </>
    ),
  },
  {
    heading: '3. Что можно делать посетителю',
    body: (
      <ul className="list-disc pl-5 space-y-1.5">
        <li>читать любые материалы Сайта без регистрации и оплаты;</li>
        <li>копировать промокоды и использовать их в своей игре;</li>
        <li>цитировать тексты с указанием активной ссылки на первоисточник;</li>
        <li>писать редакции через форму обратной связи.</li>
      </ul>
    ),
  },
  {
    heading: '4. Чего делать нельзя',
    body: (
      <ul className="list-disc pl-5 space-y-1.5">
        <li>массово копировать материалы Сайта без согласия редакции;</li>
        <li>выдавать материалы Сайта за свои или за официальную позицию Axlebolt;</li>
        <li>пытаться получить доступ к закрытым разделам, базам или CMS;</li>
        <li>использовать сайт для распространения вирусов, спама и фишинга;</li>
        <li>имитировать форму обратной связи в недобросовестных целях.</li>
      </ul>
    ),
  },
  {
    heading: '5. Что вправе делать редакция',
    body: (
      <>
        <p className="mb-2">Редакция SO2Guide может:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>обновлять и переписывать любые материалы без уведомления;</li>
          <li>удалять промокоды, которые перестали работать;</li>
          <li>ограничивать доступ к Сайту в случае автоматизированных атак;</li>
          <li>менять структуру и оформление Сайта;</li>
          <li>обновлять текст этого соглашения с публикацией новой даты редакции.</li>
        </ul>
      </>
    ),
  },
  {
    heading: '6. Промокоды и точность информации',
    body: (
      <p>
        Каждый промокод проверяется редакцией перед публикацией. Тем не менее
        Axlebolt может отозвать или ограничить код в любой момент — это вне
        нашего контроля. Мы не гарантируем 100% работоспособность кодов и не
        несём ответственности, если код перестал работать на момент вашей
        активации.
      </p>
    ),
  },
  {
    heading: '7. Ограничение ответственности',
    body: (
      <p>
        Сайт предоставляется «как есть». Редакция не отвечает за: технические
        сбои на стороне посетителя или Axlebolt, неработающие промокоды,
        изменения механики игры после публикации гайдов, действия третьих
        сайтов, на которые мы можем ссылаться. Вы пользуетесь Сайтом на свой
        риск.
      </p>
    ),
  },
  {
    heading: '8. Авторские права',
    body: (
      <p>
        Тексты гайдов и новостей, оформление страниц и логотип SO2Guide
        являются объектом авторского права. Использование материалов в
        коммерческих целях возможно только с письменного разрешения редакции.
        Скриншоты из игры и упоминания товарных знаков Standoff 2 размещены на
        правах добросовестного использования.
      </p>
    ),
  },
  {
    heading: '9. Право и юрисдикция',
    body: (
      <p>
        Соглашение регулируется законодательством Российской Федерации. Все
        споры разрешаются переговорами; если соглашение не достигнуто — в суде
        по месту нахождения администрации Сайта.
      </p>
    ),
  },
  {
    heading: '10. Связь с редакцией',
    body: (
      <p>
        По любым вопросам, связанным с этим соглашением — пишите на{' '}
        <a
          href="mailto:hello@tulagid.ru"
          className="text-blue-600 hover:text-blue-700 underline"
        >
          hello@tulagid.ru
        </a>{' '}
        или через{' '}
        <Link href="/contact" className="text-blue-600 hover:text-blue-700 underline">
          форму обратной связи
        </Link>
        .
      </p>
    ),
  },
]

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <SiteHeader />

      <section className="bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 py-10 md:py-14">
          <nav aria-label="Хлебные крошки" className="mb-4 text-xs text-slate-500">
            <ol className="flex items-center gap-1.5">
              <li><Link href="/hrc" className="hover:text-blue-600">Главная</Link></li>
              <li className="text-slate-400">/</li>
              <li className="text-slate-700">Пользовательское соглашение</li>
            </ol>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-medium mb-3">
            <FileText className="h-3.5 w-3.5" />
            Юридический документ
          </span>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
            Пользовательское соглашение
          </h1>
          <p className="mt-3 text-sm text-slate-500">
            Последнее обновление: 15 апреля 2026 года · версия 2.0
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
            href="/privacy"
            className="inline-flex items-center rounded-md border border-slate-300 bg-white px-4 py-2 text-slate-900 font-medium hover:bg-slate-50 transition-colors"
          >
            Политика конфиденциальности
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
