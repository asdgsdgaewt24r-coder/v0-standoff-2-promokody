import Link from 'next/link'
import type { Metadata } from 'next'
import { HelpCircle } from 'lucide-react'
import SiteHeader from '@/components/hrc/site-header'
import SiteFooter from '@/components/hrc/site-footer'

export const metadata: Metadata = {
  title: 'Частые вопросы — SO2Guide',
  description:
    'Ответы на популярные вопросы о промокодах Standoff 2, активации кодов, гайдах и работе портала SO2Guide.',
}

const FAQ_GROUPS: Array<{
  title: string
  items: { q: string; a: string }[]
}> = [
  {
    title: 'Промокоды',
    items: [
      {
        q: 'Где правильно вводить промокоды Standoff 2?',
        a: 'Ввод выполняется внутри игры. Откройте «Магазин» в нижнем меню, нажмите на иконку подарка в правом верхнем углу, затем введите код. Некоторые сезонные коды активируются через раздел «Боевой пропуск» → шестерёнка → «Ввести код». На сайте Axlebolt отдельной формы нет — все коды только через приложение.',
      },
      {
        q: 'Почему код, который я нашёл, не сработал?',
        a: 'Самые частые причины: 1) код истёк — у каждого кода свой срок жизни, 2) код одноразовый и был активирован на этом аккаунте раньше, 3) код привязан к региону, аккаунту или платформе, 4) опечатка при вводе. Скопируйте код кнопкой на нашей карточке — это исключит вариант с опечаткой.',
      },
      {
        q: 'Как часто появляются новые промокоды?',
        a: 'Активные коды появляются каждую неделю — обычно к крупным стримам Axlebolt, обновлениям и сезонным ивентам. Мы добавляем их в каталог в течение нескольких часов после публикации.',
      },
      {
        q: 'Можно ли активировать один код на нескольких аккаунтах?',
        a: 'Зависит от кода. Большинство публичных промокодов одноразовые на аккаунт, но не на устройство — то есть на одном телефоне можно ввести код в нескольких аккаунтах, если каждый раз входить заново. Некоторые именные и реферальные коды привязаны к конкретному пользователю и не работают на чужих аккаунтах.',
      },
    ],
  },
  {
    title: 'Гайды и обучение',
    items: [
      {
        q: 'Кто пишет гайды на сайте?',
        a: 'Редакция SO2Guide — группа активных игроков с рангами выше «Чемпиона», у которых за плечами тысячи матчей в Standoff 2. Каждый материал собирается из личного опыта, статистики из матчей и обсуждений с другими игроками.',
      },
      {
        q: 'Подойдут ли гайды для новичков?',
        a: 'Да. На странице «Гайды» материалы разбиты по уровню сложности: «Новичок», «Средний» и «Продвинутый». Начинать стоит с гайдов по экономике, прицелу и основам стрельбы — всё это в категории «Новичок».',
      },
      {
        q: 'Можно ли предложить тему для гайда?',
        a: 'Конечно. Напишите в форму обратной связи или на почту, опишите тему и зачем она вам нужна. Если запрос пересекается с интересом аудитории — добавим в план редакции.',
      },
    ],
  },
  {
    title: 'Сайт и портал',
    items: [
      {
        q: 'Сайт официальный?',
        a: 'Нет. SO2Guide — независимый фанатский портал. Мы не аффилированы с Axlebolt Ltd. и не являемся официальным каналом Standoff 2. Все упомянутые товарные знаки принадлежат их владельцам.',
      },
      {
        q: 'Нужно ли регистрироваться?',
        a: 'Нет. Все материалы открыты без регистрации, подписок и привязки телеграма. Просто открыли сайт — пользуетесь.',
      },
      {
        q: 'Какие данные собирает сайт?',
        a: 'Только обезличенную статистику посещений: с какой страницы вы пришли, какой браузер, какое устройство. Ничего персонального мы не собираем и не передаём третьим лицам. Подробности — в политике конфиденциальности.',
      },
      {
        q: 'Как сообщить, что код перестал работать?',
        a: 'Напишите в форму обратной связи на странице «Контакты». Уточните ID кода (есть в адресной строке страницы кода) и приложите скриншот ошибки в игре. Мы перепроверим и перенесём код в архив, если он действительно истёк.',
      },
    ],
  },
]

export default function FaqPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans flex flex-col">
      <SiteHeader />

      <section className="bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 py-10 md:py-14">
          <nav aria-label="Хлебные крошки" className="mb-4 text-xs text-slate-500">
            <ol className="flex items-center gap-1.5">
              <li><Link href="/hrc" className="hover:text-blue-600">Главная</Link></li>
              <li className="text-slate-400">/</li>
              <li className="text-slate-700">FAQ</li>
            </ol>
          </nav>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 text-blue-700 px-3 py-1 text-xs font-medium mb-3">
            <HelpCircle className="h-3.5 w-3.5" />
            Помощь
          </span>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
            Частые вопросы
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed max-w-2xl">
            Собрали ответы на вопросы, которые игроки чаще всего присылают
            нам в редакцию: про промокоды, активацию, гайды и работу самого портала.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-10 md:py-14 w-full flex-1">
        {FAQ_GROUPS.map((group) => (
          <section key={group.title} className="mb-10 last:mb-0">
            <h2 className="text-xl font-bold text-slate-900 mb-4 pb-2 border-b border-slate-200">
              {group.title}
            </h2>
            <div className="space-y-3">
              {group.items.map(({ q, a }) => (
                <details
                  key={q}
                  className="group rounded-lg border border-slate-200 bg-white open:shadow-sm transition-shadow"
                >
                  <summary className="cursor-pointer list-none px-5 py-4 flex items-center justify-between gap-4 text-base font-semibold text-slate-900 hover:bg-slate-50 rounded-lg transition-colors">
                    <span className="flex-1 text-pretty">{q}</span>
                    <span
                      aria-hidden="true"
                      className="flex-shrink-0 text-slate-400 group-open:rotate-45 transition-transform text-xl leading-none"
                    >
                      +
                    </span>
                  </summary>
                  <div className="px-5 pb-5 text-sm md:text-base text-slate-600 leading-relaxed">
                    {a}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}

        <div className="mt-10 rounded-lg bg-blue-600 text-white px-6 py-6 md:px-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold mb-1">Не нашли ответ?</h2>
            <p className="text-sm text-blue-100">
              Напишите редакции — отвечаем в течение суток.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-md bg-white text-blue-700 px-4 py-2.5 text-sm font-medium hover:bg-blue-50 transition-colors whitespace-nowrap"
          >
            Связаться с нами
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
