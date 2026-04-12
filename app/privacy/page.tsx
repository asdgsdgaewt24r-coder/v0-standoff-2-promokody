'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-3xl mx-auto px-4 py-12">
        <Link 
          href="/"
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8"
        >
          <ArrowLeft size={20} />
          Вернуться на главную
        </Link>

        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Политика конфиденциальности
        </h1>

        <div className="prose prose-gray max-w-none space-y-6 text-gray-700">
          <p className="text-sm text-gray-500">
            Дата последнего обновления: {new Date().toLocaleDateString('ru-RU')}
          </p>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">1. Общие положения</h2>
            <p>
              Настоящая Политика конфиденциальности (далее — Политика) определяет порядок обработки 
              и защиты персональных данных пользователей сайта standoff-2-promokody.vercel.app 
              (далее — Сайт).
            </p>
            <p>
              Используя Сайт, вы соглашаетесь с условиями настоящей Политики. Если вы не согласны 
              с условиями Политики, пожалуйста, не используйте Сайт.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">2. Какие данные мы собираем</h2>
            <p>Мы можем собирать следующие категории данных:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                <strong>Технические данные:</strong> IP-адрес, тип браузера, операционная система, 
                разрешение экрана, информация об устройстве.
              </li>
              <li>
                <strong>Данные об использовании:</strong> страницы, которые вы посещаете, время 
                посещения, источник перехода.
              </li>
              <li>
                <strong>Cookies и аналогичные технологии:</strong> для улучшения работы Сайта и 
                анализа его использования.
              </li>
            </ul>
            <p className="mt-4">
              <strong>Мы НЕ собираем:</strong> имена, адреса электронной почты, номера телефонов 
              или другие персональные данные, позволяющие идентифицировать вас лично, если вы 
              сами их не предоставите.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">3. Цели обработки данных</h2>
            <p>Собранные данные используются для:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Обеспечения функционирования Сайта</li>
              <li>Анализа посещаемости и улучшения качества контента</li>
              <li>Предотвращения мошенничества и обеспечения безопасности</li>
              <li>Соблюдения требований законодательства</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">4. Передача данных третьим лицам</h2>
            <p>
              Мы не продаём и не передаём ваши персональные данные третьим лицам, за исключением 
              следующих случаев:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>С вашего явного согласия</li>
              <li>По требованию законодательства РФ</li>
              <li>
                Для использования сервисов аналитики (Яндекс.Метрика, Google Analytics) — 
                в обезличенном виде
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">5. Cookies</h2>
            <p>
              Сайт использует файлы cookies для корректной работы и сбора статистики. 
              Вы можете отключить cookies в настройках браузера, однако это может повлиять 
              на функциональность Сайта.
            </p>
            <p>Мы используем следующие типы cookies:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Необходимые:</strong> для базовой работы Сайта</li>
              <li><strong>Аналитические:</strong> для сбора статистики посещаемости</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">6. Безопасность данных</h2>
            <p>
              Мы принимаем необходимые технические и организационные меры для защиты ваших данных 
              от несанкционированного доступа, изменения, раскрытия или уничтожения.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">7. Ваши права</h2>
            <p>В соответствии с законодательством РФ вы имеете право:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Получить информацию об обработке ваших персональных данных</li>
              <li>Требовать уточнения, блокирования или уничтожения данных</li>
              <li>Отозвать согласие на обработку персональных данных</li>
            </ul>
            <p className="mt-4">
              Для реализации своих прав вы можете связаться с нами по электронной почте: {' '}
              <a href="mailto:support@standoff2codes.ru" className="text-blue-600 hover:underline">
                support@standoff2codes.ru
              </a>
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">8. Изменения в Политике</h2>
            <p>
              Мы оставляем за собой право вносить изменения в настоящую Политику. Актуальная версия 
              всегда доступна на данной странице. Рекомендуем периодически проверять Политику на 
              наличие обновлений.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">9. Контактная информация</h2>
            <p>По всем вопросам, связанным с обработкой персональных данных:</p>
            <ul className="list-none space-y-2 mt-4">
              <li>
                <strong>Email:</strong>{' '}
                <a href="mailto:support@standoff2codes.ru" className="text-blue-600 hover:underline">
                  support@standoff2codes.ru
                </a>
              </li>
              <li>
                <strong>Telegram:</strong>{' '}
                <a href="https://t.me/standoff2codes" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  @standoff2codes
                </a>
              </li>
            </ul>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-200">
          <Link 
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft size={20} />
            Вернуться на главную
          </Link>
        </div>
      </div>
    </div>
  )
}
