'use client'

import Link from 'next/link'
import { ArrowLeft, ShieldCheck } from 'lucide-react'

const CLR_BG = '#f8fafc'
const CLR_TEXT = '#1e293b'
const CLR_MUTED = '#64748b'
const CLR_ACCENT = '#3b82f6'
const CLR_BORDER = '#e2e8f0'

const policyBlocks = [
  {
    heading: 'Раздел I. Вступительная часть',
    body: (
      <>
        <p>
          Данный документ описывает принципы работы с информацией на веб-ресурсе GamePortal (далее — «Портал»).
          Посещая страницы Портала, вы подтверждаете ознакомление с изложенными ниже положениями
          и выражаете своё согласие с ними.
        </p>
      </>
    ),
  },
  {
    heading: 'Раздел II. Перечень фиксируемой информации',
    body: (
      <>
        <p className="mb-3">Портал может автоматически регистрировать следующие категории сведений:</p>
        <ul className="list-disc list-inside space-y-1.5 ml-2">
          <li>Идентификаторы устройства и сетевого подключения (IP, user-agent).</li>
          <li>Статистика переходов между разделами и время пребывания.</li>
          <li>Локальные cookies-файлы, необходимые для корректного функционирования интерфейса.</li>
          <li>Контактные данные, если пользователь направляет обращение самостоятельно.</li>
        </ul>
      </>
    ),
  },
  {
    heading: 'Раздел III. Цели использования сведений',
    body: (
      <>
        <p className="mb-3">Собираемая информация применяется для:</p>
        <ul className="list-disc list-inside space-y-1.5 ml-2">
          <li>Обеспечения стабильной работы и защиты Портала.</li>
          <li>Анализа аудитории и улучшения публикуемых материалов.</li>
          <li>Обработки входящих запросов от посетителей.</li>
          <li>Исполнения требований применимых нормативных актов.</li>
        </ul>
      </>
    ),
  },
  {
    heading: 'Раздел IV. Передача данных',
    body: (
      <p>
        Портал не продаёт и не передаёт персональные сведения третьим лицам, за исключением
        случаев, предусмотренных законодательством, либо технической необходимости
        (хостинг-провайдеры, аналитические сервисы). Все привлекаемые подрядчики обязаны
        соблюдать режим конфиденциальности.
      </p>
    ),
  },
  {
    heading: 'Раздел V. Применение cookies',
    body: (
      <p>
        Портал использует cookies для сохранения пользовательских настроек и сбора
        обезличенной статистики. Вы можете отключить cookies в настройках браузера,
        однако это может ограничить доступность отдельных функций.
      </p>
    ),
  },
  {
    heading: 'Раздел VI. Права посетителей',
    body: (
      <>
        <p className="mb-3">Каждый посетитель вправе:</p>
        <ul className="list-disc list-inside space-y-1.5 ml-2">
          <li>Запросить информацию о хранящихся данных.</li>
          <li>Потребовать исправления или удаления своих сведений.</li>
          <li>Отозвать ранее данное согласие на обработку.</li>
          <li>Обратиться в контролирующий орган при наличии претензий.</li>
        </ul>
      </>
    ),
  },
  {
    heading: 'Раздел VII. Меры защиты',
    body: (
      <p>
        Для обеспечения сохранности данных применяется защищённое HTTPS-соединение,
        разграничение прав доступа и регулярный аудит безопасности. Вместе с тем
        ни один интернет-сервис не может гарантировать абсолютную защиту.
      </p>
    ),
  },
  {
    heading: 'Раздел VIII. Изменение документа',
    body: (
      <p>
        Администрация оставляет за собой право вносить правки в настоящий документ.
        Актуальная версия всегда размещена на данной странице с указанием даты
        последнего обновления.
      </p>
    ),
  },
  {
    heading: 'Раздел IX. Обратная связь',
    body: (
      <>
        <p className="mb-3">По вопросам, касающимся обработки данных, обращайтесь:</p>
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

export default function PrivacyPolicyPage() {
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
            <ShieldCheck className="w-3 h-3" />
            Правовая информация
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3 text-balance">
            Политика обработки данных
          </h1>
          <p className="text-sm" style={{ color: CLR_MUTED }}>
            Редакция от 1 апреля 2026 года
          </p>
        </div>

        <div className="space-y-8 text-sm leading-relaxed" style={{ color: CLR_MUTED }}>
          {policyBlocks.map((block, idx) => (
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
            <Link href="/privacy" style={{ color: CLR_ACCENT }}>
              Конфиденциальность
            </Link>
            <Link href="/terms" className="hover:opacity-70 transition-opacity">
              Условия
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
