import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

// Dedicated privacy policy for the /gamelend1 landing.
// Tied to a specific domain (rfurso2ga.org) so the document satisfies
// 152-ФЗ (must name the operator) and Yandex.Direct moderation, which
// requires legal pages to clearly identify the resource by its address.
export const metadata: Metadata = {
  title: 'Политика конфиденциальности — AppReview',
  description: 'Политика обработки персональных данных сайта rfurso2ga.org',
  robots: { index: true, follow: true },
}

const SITE_DOMAIN = 'rfurso2ga.org'
const SITE_URL = `https://${SITE_DOMAIN}`
const CONTACT_EMAIL = `info@${SITE_DOMAIN}`
const EFFECTIVE_DATE = '19 апреля 2026 г.'

export default function GamelendPrivacy() {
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

        <h1 className="text-3xl font-bold mb-2">Политика конфиденциальности</h1>
        <p className="text-sm text-slate-500 mb-8">Действует с {EFFECTIVE_DATE}</p>

        <div className="prose prose-slate max-w-none space-y-6 text-[15px] leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">1. Общие положения</h2>
            <p>
              Настоящая Политика обработки персональных данных (далее — «Политика»)
              разработана в соответствии с Федеральным законом от 27.07.2006 № 152-ФЗ
              «О персональных данных» и регулирует порядок обработки персональных данных
              посетителей информационного ресурса, расположенного по адресу{' '}
              <a href={SITE_URL} className="text-slate-900 underline">
                {SITE_DOMAIN}
              </a>{' '}
              (далее — «Сайт»).
            </p>
            <p>
              Используя Сайт, вы подтверждаете, что ознакомились с условиями настоящей
              Политики и согласны с ними. Если вы не согласны с условиями обработки данных,
              просим прекратить использование Сайта.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">2. Оператор обработки данных</h2>
            <p>
              Оператором обработки персональных данных выступает администрация сайта{' '}
              {SITE_DOMAIN}. Контактный адрес для связи по вопросам обработки персональных
              данных:{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-slate-900 underline">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">3. Какие данные мы собираем</h2>
            <p>В процессе использования Сайта могут собираться следующие категории данных:</p>
            <ul className="list-disc pl-6 space-y-1.5 mt-2">
              <li>
                IP-адрес устройства, с которого осуществляется доступ к Сайту;
              </li>
              <li>
                информация о браузере, операционной системе, типе устройства, разрешении
                экрана и языке интерфейса;
              </li>
              <li>
                данные о страницах, которые посещал пользователь, время посещения и
                источник перехода (referrer);
              </li>
              <li>
                идентификаторы файлов cookie и аналогичных технологий, в том числе для
                целей веб-аналитики (Яндекс.Метрика и подобные сервисы).
              </li>
            </ul>
            <p className="mt-3">
              Сайт <strong>не запрашивает и не хранит</strong> имена, адреса электронной
              почты, номера телефонов, платёжные реквизиты или иную идентифицирующую
              информацию пользователей. Регистрация и авторизация на Сайте не требуются.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">
              4. Цели обработки данных
            </h2>
            <ul className="list-disc pl-6 space-y-1.5">
              <li>
                обеспечение функционирования Сайта и корректного отображения контента;
              </li>
              <li>
                сбор обезличенной статистики посещений для улучшения качества материалов;
              </li>
              <li>
                защита Сайта от автоматизированных атак, спама и мошеннических действий;
              </li>
              <li>
                выполнение требований законодательства Российской Федерации.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">5. Использование cookie-файлов</h2>
            <p>
              Сайт использует файлы cookie — небольшие текстовые файлы, которые сохраняются
              в браузере пользователя. Cookie применяются для запоминания настроек,
              корректной работы интерфейса и сбора анонимной статистики.
            </p>
            <p className="mt-2">
              Вы можете отключить использование cookie в настройках своего браузера. В этом
              случае часть функций Сайта может работать некорректно.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">
              6. Передача данных третьим лицам
            </h2>
            <p>
              Сайт не передаёт собранные данные третьим лицам, за исключением случаев,
              предусмотренных законодательством Российской Федерации, а также передачи
              обезличенных данных провайдерам сервисов веб-аналитики (Яндекс.Метрика и
              аналогичные) для целей агрегированной статистики.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">7. Сроки хранения</h2>
            <p>
              Технические данные (логи доступа, cookie-идентификаторы) хранятся не более
              12 месяцев с момента сбора, после чего автоматически удаляются или
              обезличиваются.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">8. Права пользователей</h2>
            <p>В соответствии с законодательством, вы имеете право:</p>
            <ul className="list-disc pl-6 space-y-1.5 mt-2">
              <li>получать информацию о факте обработки своих данных;</li>
              <li>требовать уточнения, блокирования или удаления своих данных;</li>
              <li>отозвать согласие на обработку данных;</li>
              <li>обжаловать действия оператора в Роскомнадзоре или в судебном порядке.</li>
            </ul>
            <p className="mt-3">
              Для реализации указанных прав направьте обращение на адрес{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-slate-900 underline">
                {CONTACT_EMAIL}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">9. Изменения Политики</h2>
            <p>
              Администрация Сайта вправе вносить изменения в настоящую Политику. Актуальная
              редакция всегда доступна по адресу{' '}
              <a href={`${SITE_URL}/gamelend1/privacy`} className="text-slate-900 underline">
                {SITE_URL}/gamelend1/privacy
              </a>
              . Дата вступления изменений в силу указывается в начале документа.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mt-6 mb-3">10. Контакты</h2>
            <p>
              По любым вопросам, связанным с обработкой персональных данных, обращайтесь
              на адрес{' '}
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
