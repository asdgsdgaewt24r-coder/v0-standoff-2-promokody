import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

// Dedicated terms of use for /gamelend1.
// Domain-specific (rfurso2ga.org) so it pairs with the dedicated
// privacy policy and satisfies Yandex.Direct's requirement that
// legal documents identify the resource by URL.
export const metadata: Metadata = {
  title: 'Пользовательское соглашение — AppReview',
  description: 'Условия использования сайта rfurso2ga.org',
  robots: { index: true, follow: true },
}

const SITE_DOMAIN = 'rfurso2ga.org'
const SITE_URL = `https://${SITE_DOMAIN}`
const CONTACT_EMAIL = `info@${SITE_DOMAIN}`
const EFFECTIVE_DATE = '19 апреля 2026 г.'

export default function GamelendTerms() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <Link
          href="/gamelend1"
          className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Вернуться на главную
        </Link>

        <h1 className="text-3xl font-bold mb-2">Пользовательское соглашение</h1>
        <p className="text-sm text-slate-500 mb-8">Действует с {EFFECTIVE_DATE}</p>

        <div className="prose prose-slate max-w-none space-y-6 text-[15px] leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">1. Предмет соглашения</h2>
            <p>
              Настоящее Пользовательское соглашение (далее — «Соглашение») регулирует
              отношения между администрацией информационного ресурса{' '}
              <a href={SITE_URL} className="text-slate-900 underline">
                {SITE_DOMAIN}
              </a>{' '}
              (далее — «Сайт») и любым лицом, использующим Сайт (далее — «Пользователь»).
            </p>
            <p>
              Использование Сайта означает безоговорочное согласие Пользователя со всеми
              условиями настоящего Соглашения. Если вы не согласны с условиями, просим
              прекратить использование Сайта.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">2. Описание Сайта</h2>
            <p>
              Сайт является информационным ресурсом, содержащим редакционные обзоры и
              рейтинги популярных мобильных приложений. Цель Сайта — помочь пользователям
              ознакомиться с актуальными приложениями для смартфонов и планшетов.
            </p>
            <p>
              Сайт <strong>не является</strong> магазином приложений, не осуществляет
              распространение программного обеспечения и не предоставляет услуг по
              установке приложений. Все ссылки на скачивание ведут на официальные
              магазины App Store, Google Play, RuStore и аналогичные.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">
              3. Интеллектуальная собственность
            </h2>
            <p>
              Названия, логотипы, иконки и торговые марки упомянутых на Сайте мобильных
              приложений принадлежат их правообладателям и используются исключительно в
              описательных и информационных целях в рамках цитирования и обзора.
            </p>
            <p className="mt-2">
              Администрация Сайта не аффилирована с разработчиками или правообладателями
              упомянутых приложений и не выступает их официальным представителем.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">
              4. Достоверность информации
            </h2>
            <p>
              Информация на Сайте (рейтинги, количество загрузок, описания) собирается из
              открытых источников и носит ознакомительный характер. Данные могут отличаться
              от актуальных значений на момент посещения Сайта.
            </p>
            <p className="mt-2">
              Перед установкой любого приложения рекомендуем самостоятельно ознакомиться с
              актуальной информацией на странице приложения в официальном магазине, включая
              отзывы пользователей, требования к устройству и условия использования.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">5. Ограничение ответственности</h2>
            <p>
              Администрация Сайта не несёт ответственности за:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 mt-2">
              <li>
                содержание, качество и работоспособность приложений, упомянутых в обзорах;
              </li>
              <li>
                действия третьих лиц, включая владельцев магазинов приложений и
                разработчиков;
              </li>
              <li>
                любой прямой или косвенный ущерб, возникший в результате использования
                информации, размещённой на Сайте;
              </li>
              <li>
                временную недоступность Сайта по техническим причинам.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">6. Обязанности Пользователя</h2>
            <p>Пользователь обязуется:</p>
            <ul className="list-disc pl-6 space-y-1.5 mt-2">
              <li>не использовать Сайт для совершения противоправных действий;</li>
              <li>
                не предпринимать попыток нарушения работоспособности Сайта, включая
                автоматизированный сбор данных, DDoS-атаки и поиск уязвимостей;
              </li>
              <li>соблюдать требования законодательства Российской Федерации.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">7. Изменения Соглашения</h2>
            <p>
              Администрация Сайта вправе вносить изменения в настоящее Соглашение в любое
              время без предварительного уведомления Пользователя. Актуальная редакция
              всегда доступна по адресу{' '}
              <a href={`${SITE_URL}/gamelend1/terms`} className="text-slate-900 underline">
                {SITE_URL}/gamelend1/terms
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">8. Применимое право</h2>
            <p>
              Настоящее Соглашение регулируется законодательством Российской Федерации.
              Все споры, возникающие в связи с использованием Сайта, подлежат разрешению в
              соответствии с действующим законодательством РФ.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">9. Контакты</h2>
            <p>
              По всем вопросам, связанным с использованием Сайта, обращайтесь на адрес{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-slate-900 underline">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}
