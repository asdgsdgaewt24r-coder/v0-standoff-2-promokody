import Link from 'next/link'
import { ArrowLeft, Shield } from 'lucide-react'

export const metadata = {
  title: 'Политика конфиденциальности — SO2 Top',
  description: 'Политика конфиденциальности информационного портала SO2 Top',
}

const sections = [
  {
    title: '1. Общие положения',
    content: (
      <>
        <p>
          Настоящая Политика конфиденциальности (далее — «Политика») распространяется на все сведения,
          которые портал SO2 Top (<a href="https://ghrso2sa.org" className="hover:underline" style={{ color: '#e63946' }}>ghrso2sa.org</a>) получает
          от посетителей в ходе использования ресурса. Продолжая работу с сайтом, вы выражаете согласие
          с положениями настоящей Политики в полном объёме.
        </p>
      </>
    ),
  },
  {
    title: '2. Категории собираемых сведений',
    content: (
      <>
        <p className="mb-3">В рамках работы платформы могут фиксироваться следующие данные:</p>
        <ul className="space-y-2 pl-4">
          {[
            'Технические параметры: IP-адрес, версия браузера, тип операционной системы, источник перехода.',
            'Поведенческая активность: посещаемые разделы, длительность сессии, взаимодействие с элементами.',
            'Файлы cookies: временные данные, хранящиеся в браузере для обеспечения корректной работы сервиса.',
            'Контактные реквизиты: адрес электронной почты, если пользователь обращался самостоятельно.',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#e63946' }} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    title: '3. Назначение обработки данных',
    content: (
      <>
        <p className="mb-3">Полученные сведения задействованы исключительно в следующих целях:</p>
        <ul className="space-y-2 pl-4">
          {[
            'Поддержание стабильности и защищённости платформы.',
            'Мониторинг посещаемости и совершенствование материалов.',
            'Обработка запросов и обращений пользователей.',
            'Выполнение требований действующего законодательства.',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#e63946' }} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    title: '4. Передача сведений третьим сторонам',
    content: (
      <p>
        Персональные данные не реализуются и не передаются сторонним организациям, за исключением
        ситуаций, предусмотренных законодательством, либо в случаях технической необходимости
        (например, облачная инфраструктура). Все привлекаемые подрядчики обязаны соблюдать режим
        конфиденциальности в полном объёме.
      </p>
    ),
  },
  {
    title: '5. Использование cookies',
    content: (
      <p>
        Сайт применяет cookies для сохранения настроек интерфейса и сбора статистики. Пользователь
        вправе деактивировать cookies через параметры браузера — однако это может ограничить
        доступность отдельных функций ресурса.
      </p>
    ),
  },
  {
    title: '6. Права пользователей',
    content: (
      <>
        <p className="mb-3">Каждый пользователь вправе:</p>
        <ul className="space-y-2 pl-4">
          {[
            'Запросить перечень хранящихся данных о себе.',
            'Добиться исправления либо полного удаления своих данных.',
            'Отозвать ранее выданное согласие на обработку данных.',
            'Направить жалобу в уполномоченный контролирующий орган.',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#e63946' }} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    title: '7. Защита данных',
    content: (
      <p>
        Для обеспечения сохранности информации применяется комплекс технических и организационных мер:
        защищённое HTTPS-соединение, разграничение прав доступа к серверам, периодический аудит
        системы безопасности. Вместе с тем ни один интернет-сервис не может гарантировать
        абсолютную защиту от всех угроз.
      </p>
    ),
  },
  {
    title: '8. Актуализация Политики',
    content: (
      <p>
        Администрация оставляет за собой право корректировать положения настоящей Политики.
        Действующая редакция всегда размещена на этой странице с указанием даты последнего
        пересмотра.
      </p>
    ),
  },
  {
    title: '9. Контактные данные',
    content: (
      <>
        <p className="mb-3">По вопросам, связанным с обработкой персональных данных, обращайтесь:</p>
        <div className="p-4 rounded-xl border space-y-2" style={{ background: '#111', borderColor: '#1f1f1f' }}>
          <p><span className="text-[#555]">Email:</span>{' '}
            <a href="mailto:privacy@ghrso2sa.org" className="hover:underline" style={{ color: '#e63946' }}>privacy@ghrso2sa.org</a>
          </p>
          <p><span className="text-[#555]">Сайт:</span>{' '}
            <a href="https://ghrso2sa.org" className="hover:underline" style={{ color: '#e63946' }}>ghrso2sa.org</a>
          </p>
        </div>
      </>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <div className="min-h-screen text-white" style={{ background: '#0a0a0a', fontFamily: 'system-ui, sans-serif' }}>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b" style={{ background: 'rgba(10,10,10,0.97)', borderColor: '#1f1f1f', backdropFilter: 'blur(8px)' }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-[10px]" style={{ background: '#e63946', color: '#fff' }}>
              SO2
            </div>
            <span className="font-bold text-white text-sm">SO2 Top</span>
          </Link>
          <Link href="/" className="flex items-center gap-1.5 text-xs text-[#555] hover:text-white transition-colors">
            <ArrowLeft className="w-3.5 h-3.5" />
            На главную
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">

        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-5 border" style={{ background: 'rgba(230,57,70,0.1)', borderColor: 'rgba(230,57,70,0.3)', color: '#e63946' }}>
            <Shield className="w-3 h-3" />
            Правовой документ
          </div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight mb-3 text-balance">
            Политика конфиденциальности
          </h1>
          <p className="text-[#555] text-sm">Последнее обновление: 1 января 2025 года</p>
        </div>

        <div className="space-y-8 text-sm text-[#888] leading-relaxed">
          {sections.map((s, i) => (
            <section key={i} className="border-b pb-8" style={{ borderColor: '#141414' }}>
              <h2 className="text-white font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>{s.title}</h2>
              {s.content}
            </section>
          ))}
        </div>

        <div className="mt-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all active:scale-95"
            style={{ background: '#e63946', color: '#fff' }}
          >
            <ArrowLeft className="w-4 h-4" />
            На главную
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t py-6 mt-4" style={{ background: '#080808', borderColor: '#141414' }}>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#333]">
          <p>© 2025 SO2 Top. Все права защищены.</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="transition-colors" style={{ color: '#e63946' }}>Конфиденциальность</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Условия использования</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
