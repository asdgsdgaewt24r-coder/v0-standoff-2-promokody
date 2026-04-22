'use client'

import Link from 'next/link'
import { ArrowLeft, FileText } from 'lucide-react'

const CLR_BG = '#f8fafc'
const CLR_TEXT = '#1e293b'
const CLR_MUTED = '#64748b'
const CLR_ACCENT = '#3b82f6'
const CLR_BORDER = '#e2e8f0'

const termsBlocks = [
  {
    heading: 'Статья 1. Предмет соглашения',
    body: (
      <>
        <p className="mb-3">
          Настоящее Пользовательское соглашение (далее — «Соглашение») определяет порядок
          взаимодействия между администрацией информационного ресурса GamePortal
          (далее — «Ресурс») и лицами, посещающими его страницы (далее — «Посетитель»).
        </p>
        <p>
          Использование Ресурса означает безоговорочное принятие Посетителем всех
          положений Соглашения в действующей редакции.
        </p>
      </>
    ),
  },
  {
    heading: 'Статья 2. Характеристика Ресурса',
    body: (
      <>
        <p className="mb-3">
          GamePortal — некоммерческий информационный портал, ориентированный на аудиторию
          мобильных игр. Ресурс предоставляет:
        </p>
        <ul className="list-disc list-inside space-y-1.5 ml-2 mb-4">
          <li>Обзоры, гайды и аналитические материалы об игровых проектах.</li>
          <li>Сведения о событиях, обновлениях и киберспортивных турнирах.</li>
          <li>Ссылки на официальные и партнёрские ресурсы сообщества.</li>
        </ul>
        <div
          className="p-4 rounded-lg border"
          style={{ background: '#fff', borderColor: 'rgba(59,130,246,0.25)' }}
        >
          <p className="text-xs" style={{ color: CLR_ACCENT }}>
            <strong>Уведомление:</strong> GamePortal является независимым проектом и не
            аффилирован с разработчиками или издателями игр. Все упомянутые товарные знаки
            принадлежат их законным владельцам.
          </p>
        </div>
      </>
    ),
  },
  {
    heading: 'Статья 3. Права Посетителя',
    body: (
      <>
        <p className="mb-3">Посетитель вправе:</p>
        <ul className="list-disc list-inside space-y-1.5 ml-2">
          <li>Свободно знакомиться с публикуемыми материалами без регистрации.</li>
          <li>Использовать информацию в личных, некоммерческих целях.</li>
          <li>Обращаться к администрации с вопросами и предложениями.</li>
        </ul>
      </>
    ),
  },
  {
    heading: 'Статья 4. Обязанности Посетителя',
    body: (
      <>
        <p className="mb-3">Посетитель обязуется:</p>
        <ul className="list-disc list-inside space-y-1.5 ml-2">
          <li>Соблюдать положения настоящего Соглашения.</li>
          <li>Воздерживаться от противоправных действий при использовании Ресурса.</li>
          <li>Не предпринимать попыток несанкционированного доступа к инфраструктуре.</li>
          <li>Не распространять контент, нарушающий права третьих лиц.</li>
        </ul>
      </>
    ),
  },
  {
    heading: 'Статья 5. Компетенция администрации',
    body: (
      <>
        <p className="mb-3">Администрация вправе:</p>
        <ul className="list-disc list-inside space-y-1.5 ml-2 mb-4">
          <li>Обновлять и модифицировать контент без предварительного уведомления.</li>
          <li>Ограничивать доступ при выявлении нарушений Соглашения.</li>
          <li>Вносить изменения в текст настоящего Соглашения.</li>
        </ul>
        <p className="mb-3">Администрация обязуется:</p>
        <ul className="list-disc list-inside space-y-1.5 ml-2">
          <li>Поддерживать работоспособность Ресурса в рамках технических возможностей.</li>
          <li>Соблюдать Политику обработки данных.</li>
          <li>Рассматривать обращения Посетителей в разумные сроки.</li>
        </ul>
      </>
    ),
  },
  {
    heading: 'Статья 6. Отказ от гарантий',
    body: (
      <>
        <p className="mb-3">
          Материалы Ресурса предоставляются «как есть». Администрация не гарантирует:
        </p>
        <ul className="list-disc list-inside space-y-1.5 ml-2">
          <li>Бесперебойную и безошибочную работу сервиса.</li>
          <li>Полноту и актуальность всех публикуемых сведений.</li>
          <li>Достижение каких-либо конкретных результатов от использования материалов.</li>
        </ul>
      </>
    ),
  },
  {
    heading: 'Статья 7. Интеллектуальная собственность',
    body: (
      <p>
        Авторские материалы Ресурса (тексты, оформление, графика) являются собственностью
        администрации либо размещены с согласия правообладателей. Упоминание игровых
        проектов и товарных знаков носит исключительно информационный характер.
      </p>
    ),
  },
  {
    heading: 'Статья 8. Внешние ссылки',
    body: (
      <p>
        Ресурс может содержать переходы на сторонние сайты. Администрация не несёт
        ответственности за содержание, политику конфиденциальности и безопасность
        внешних площадок. Переход осуществляется на усмотрение Посетителя.
      </p>
    ),
  },
  {
    heading: 'Статья 9. Ограничение ответственности',
    body: (
      <>
        <p className="mb-3">Администрация не несёт ответственности за:</p>
        <ul className="list-disc list-inside space-y-1.5 ml-2">
          <li>Действия и решения третьих лиц.</li>
          <li>Технические сбои, не вызванные умышленными действиями администрации.</li>
          <li>Любые прямые или косвенные убытки, связанные с использованием Ресурса.</li>
        </ul>
      </>
    ),
  },
  {
    heading: 'Статья 10. Применимое право',
    body: (
      <p>
        Настоящее Соглашение регулируется нормами действующего законодательства.
        Споры разрешаются путём переговоров, а при недостижении согласия — в
        установленном законом порядке.
      </p>
    ),
  },
  {
    heading: 'Статья 11. Изменение Соглашения',
    body: (
      <p>
        Администрация вправе пересматривать Соглашение в любое время. Продолжение
        использования Ресурса после публикации обновлённой редакции означает согласие
        с внесёнными изменениями.
      </p>
    ),
  },
  {
    heading: 'Статья 12. Контактные сведения',
    body: (
      <>
        <p className="mb-3">По всем вопросам, связанным с Ресурсом, обращайтесь:</p>
        <div
          className="p-4 rounded-lg border space-y-1.5"
          style={{ background: '#fff', borderColor: CLR_BORDER }}
        >
          <p>
            <span style={{ color: CLR_MUTED }}>Email:</span>{' '}
            <a href="mailto:info@gameportal.site" className="hover:underline" style={{ color: CLR_ACCENT }}>
              info@gameportal.site
            </a>
          </p>
        </div>
      </>
    ),
  },
]

export default function TermsOfUsePage() {
  return (
    <div className="min-h-screen" style={{ background: CLR_BG, color: CLR_TEXT, fontFamily: 'system-ui, sans-serif' }}>
      {/* Header */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{ background: 'rgba(248,250,252,0.95)', borderColor: CLR_BORDER, backdropFilter: 'blur(8px)' }}
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-[10px]"
              style={{ background: CLR_ACCENT, color: '#fff' }}
            >
              GP
            </div>
            <span className="font-bold text-sm">GamePortal</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs transition-colors hover:opacity-70"
            style={{ color: CLR_MUTED }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Вернуться
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="mb-10">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-5 border"
            style={{ background: 'rgba(59,130,246,0.08)', borderColor: 'rgba(59,130,246,0.25)', color: CLR_ACCENT }}
          >
            <FileText className="w-3 h-3" />
            Правовая информация
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3 text-balance">
            Пользовательское соглашение
          </h1>
          <p className="text-sm" style={{ color: CLR_MUTED }}>
            Редакция от 1 апреля 2026 года
          </p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed" style={{ color: CLR_MUTED }}>
          {termsBlocks.map((block, idx) => (
            <section key={idx} className="border-b pb-8" style={{ borderColor: CLR_BORDER }}>
              <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: CLR_TEXT }}>
                {block.heading}
              </h2>
              {block.body}
            </section>
          ))}
        </div>

        <div className="mt-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-sm transition-all active:scale-95"
            style={{ background: CLR_ACCENT, color: '#fff' }}
          >
            <ArrowLeft className="w-4 h-4" />
            На главную
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 mt-4" style={{ background: '#fff', borderColor: CLR_BORDER }}>
        <div
          className="max-w-3xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]"
          style={{ color: CLR_MUTED }}
        >
          <p>© 2026 GamePortal. Информационный ресурс. 0+</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:opacity-70 transition-opacity">
              Конфиденциальность
            </Link>
            <Link href="/terms" style={{ color: CLR_ACCENT }}>
              Условия
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
