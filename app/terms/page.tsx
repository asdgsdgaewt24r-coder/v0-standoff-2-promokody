import Link from 'next/link'
import { ArrowLeft, FileText } from 'lucide-react'

export const metadata = {
  title: 'Условия использования — SO2 Top',
  description: 'Условия использования информационного портала SO2 Top',
}

export default function TermsPage() {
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
            <FileText className="w-3 h-3" />
            Правовой документ
          </div>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight mb-3 text-balance">
            Условия использования
          </h1>
          <p className="text-[#555] text-sm">Последнее обновление: 1 января 2025 года</p>
        </div>

        <div className="space-y-8 text-sm text-[#888] leading-relaxed">

          <section className="border-b pb-8" style={{ borderColor: '#141414' }}>
            <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>1. Общие положения</h2>
            <p className="mb-3">
              Настоящие Условия использования (далее — «Условия») регламентируют взаимоотношения между
              администрацией портала SO2 Top (<a href="https://ghrso2sa.org" className="hover:underline" style={{ color: '#e63946' }}>ghrso2sa.org</a>) и
              посетителями ресурса (далее — «Пользователь»).
            </p>
            <p>
              Факт посещения и использования сайта означает безусловное принятие Пользователем
              всех положений настоящих Условий в действующей редакции.
            </p>
          </section>

          <section className="border-b pb-8" style={{ borderColor: '#141414' }}>
            <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>2. Описание платформы</h2>
            <p className="mb-3">
              SO2 Top — информационный игровой портал для аудитории Standoff 2. Ресурс предоставляет:
            </p>
            <ul className="space-y-2 pl-4 mb-4">
              {[
                'Тактические материалы, разборы оружия и обзоры скинов.',
                'Актуальные сведения об игровых событиях и обновлениях.',
                'Рейтинги игроков и новости киберспортивной сцены.',
                'Ссылки на официальные и партнёрские ресурсы сообщества.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#e63946' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="p-4 rounded-xl border" style={{ background: '#111', borderColor: '#2d0a0e' }}>
              <p className="text-xs" style={{ color: '#e63946' }}>
                <strong>Важно:</strong> SO2 Top является независимым информационным ресурсом и не имеет
                аффилиации с компанией Axlebolt — разработчиком Standoff 2. Все товарные знаки
                принадлежат своим законным правообладателям.
              </p>
            </div>
          </section>

          <section className="border-b pb-8" style={{ borderColor: '#141414' }}>
            <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>3. Права и обязанности пользователя</h2>
            <p className="mb-3 text-[#777]">Пользователь вправе:</p>
            <ul className="space-y-2 pl-4 mb-4">
              {[
                'Свободно просматривать публикуемые материалы без регистрации.',
                'Применять размещённую информацию в личных, некоммерческих целях.',
                'Направлять запросы и предложения администрации платформы.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#e63946' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mb-3 text-[#777]">Пользователь обязан:</p>
            <ul className="space-y-2 pl-4">
              {[
                'Соблюдать положения настоящих Условий.',
                'Не совершать противоправных действий с использованием ресурса.',
                'Не предпринимать попыток несанкционированного доступа к инфраструктуре сайта.',
                'Не распространять контент, нарушающий права третьих лиц.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#e63946' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-b pb-8" style={{ borderColor: '#141414' }}>
            <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>4. Полномочия администрации</h2>
            <p className="mb-3 text-[#777]">Администрация вправе:</p>
            <ul className="space-y-2 pl-4 mb-4">
              {[
                'Обновлять и модифицировать контент платформы без предупреждения.',
                'Ограничивать доступ при зафиксированных нарушениях Условий.',
                'Вносить правки в действующую редакцию Условий.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#e63946' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <p className="mb-3 text-[#777]">Администрация обязуется:</p>
            <ul className="space-y-2 pl-4">
              {[
                'Поддерживать работоспособность платформы в пределах технических возможностей.',
                'Соблюдать Политику конфиденциальности.',
                'Реагировать на обращения пользователей в разумные сроки.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#e63946' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-b pb-8" style={{ borderColor: '#141414' }}>
            <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>5. Отказ от гарантий</h2>
            <p className="mb-3">
              Материалы и функционал сайта предоставляются в состоянии «как есть». Администрация
              не берёт на себя гарантий относительно:
            </p>
            <ul className="space-y-2 pl-4">
              {[
                'Бесперебойной и безошибочной работы платформы.',
                'Полноты и актуальности публикуемых сведений на каждый конкретный момент.',
                'Результатов, которых пользователь рассчитывает достичь, применяя материалы сайта.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#e63946' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-b pb-8" style={{ borderColor: '#141414' }}>
            <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>6. Интеллектуальная собственность</h2>
            <p>
              Все авторские материалы платформы (тексты, дизайн, графика) являются собственностью
              администрации SO2 Top или размещены с согласия правообладателей. Standoff 2 и сопутствующие
              товарные знаки принадлежат Axlebolt Ltd. Их упоминание на сайте носит исключительно
              информационный характер.
            </p>
          </section>

          <section className="border-b pb-8" style={{ borderColor: '#141414' }}>
            <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>7. Внешние ссылки</h2>
            <p>
              Платформа может содержать переходы на сторонние ресурсы. Администрация не несёт
              ответственности за содержание, конфиденциальность и безопасность внешних сайтов.
              Переход по таким ссылкам осуществляется на усмотрение пользователя.
            </p>
          </section>

          <section className="border-b pb-8" style={{ borderColor: '#141414' }}>
            <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>8. Ограничение ответственности</h2>
            <p className="mb-3">Администрация не несёт ответственности за:</p>
            <ul className="space-y-2 pl-4">
              {[
                'Действия и решения третьих лиц.',
                'Технические сбои, не обусловленные действиями администрации.',
                'Любые прямые или косвенные потери пользователя, связанные с применением материалов сайта.',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#e63946' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="border-b pb-8" style={{ borderColor: '#141414' }}>
            <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>9. Применимое право</h2>
            <p>
              Настоящие Условия регулируются нормами действующего законодательства. Разногласия
              разрешаются путём переговоров, а при невозможности достичь согласия — в установленном
              законом порядке.
            </p>
          </section>

          <section className="border-b pb-8" style={{ borderColor: '#141414' }}>
            <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>10. Пересмотр Условий</h2>
            <p>
              Администрация вправе обновлять настоящие Условия в любое время. Продолжение
              использования сайта после публикации новой редакции означает согласие с внесёнными
              изменениями.
            </p>
          </section>

          <section>
            <h2 className="font-bold text-sm mb-4 uppercase tracking-widest" style={{ color: '#ccc' }}>11. Контактная информация</h2>
            <p className="mb-3">По всем вопросам, связанным с платформой, обращайтесь:</p>
            <div className="p-4 rounded-xl border space-y-2" style={{ background: '#111', borderColor: '#1f1f1f' }}>
              <p><span className="text-[#555]">Email:</span>{' '}
                <a href="mailto:support@ghrso2sa.org" className="hover:underline" style={{ color: '#e63946' }}>support@ghrso2sa.org</a>
              </p>
              <p><span className="text-[#555]">Сайт:</span>{' '}
                <a href="https://ghrso2sa.org" className="hover:underline" style={{ color: '#e63946' }}>ghrso2sa.org</a>
              </p>
            </div>
          </section>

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
            <Link href="/privacy" className="hover:text-white transition-colors">Конфиденциальность</Link>
            <Link href="/terms" className="transition-colors" style={{ color: '#e63946' }}>Условия использования</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
