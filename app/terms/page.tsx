'use client'

import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function TermsOfUse() {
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
          Условия использования
        </h1>

        <div className="prose prose-gray max-w-none space-y-6 text-gray-700">
          <p className="text-sm text-gray-500">
            Дата последнего обновления: {new Date().toLocaleDateString('ru-RU')}
          </p>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">1. Общие положения</h2>
            <p>
              Настоящие Условия использования (далее — Условия) регулируют отношения между 
              администрацией сайта standoff-2-promokody.vercel.app (далее — Сайт, Администрация) 
              и пользователем Сайта (далее — Пользователь).
            </p>
            <p>
              Использование Сайта означает полное и безоговорочное принятие Пользователем 
              настоящих Условий.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">2. Описание сервиса</h2>
            <p>
              Сайт представляет собой информационный ресурс для игроков Standoff 2. 
              Сайт предоставляет:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Информацию о промокодах игры Standoff 2</li>
              <li>Новости и обновления игрового сообщества</li>
              <li>Ссылки на официальные и партнёрские ресурсы</li>
            </ul>
            <p className="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <strong>Важно:</strong> Сайт является неофициальным информационным ресурсом 
              и не связан с компанией Axlebolt (разработчиком игры Standoff 2). 
              Все торговые марки принадлежат их законным владельцам.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">3. Права и обязанности Пользователя</h2>
            <p><strong>Пользователь имеет право:</strong></p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Свободно просматривать информацию на Сайте</li>
              <li>Использовать размещённую информацию в личных некоммерческих целях</li>
              <li>Обращаться к Администрации с вопросами и предложениями</li>
            </ul>
            
            <p className="mt-4"><strong>Пользователь обязуется:</strong></p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Соблюдать настоящие Условия</li>
              <li>Не использовать Сайт для противоправных действий</li>
              <li>Не пытаться получить несанкционированный доступ к ресурсам Сайта</li>
              <li>Не распространять информацию, нарушающую права третьих лиц</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">4. Права и обязанности Администрации</h2>
            <p><strong>Администрация имеет право:</strong></p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Изменять содержимое Сайта без предварительного уведомления</li>
              <li>Ограничивать доступ к Сайту при нарушении Условий</li>
              <li>Вносить изменения в настоящие Условия</li>
            </ul>
            
            <p className="mt-4"><strong>Администрация обязуется:</strong></p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Обеспечивать работоспособность Сайта в меру технических возможностей</li>
              <li>Соблюдать Политику конфиденциальности</li>
              <li>Рассматривать обращения Пользователей</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">5. Отказ от гарантий</h2>
            <p>
              Сайт и его содержимое предоставляются «как есть» (as is). Администрация не 
              гарантирует:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Работоспособность всех промокодов — они могут быть ограничены по времени или количеству активаций</li>
              <li>Бесперебойную работу Сайта</li>
              <li>Отсутствие ошибок в информации</li>
            </ul>
            <p className="mt-4">
              Пользователь использует информацию с Сайта на свой страх и риск. 
              Администрация не несёт ответственности за возможные убытки, связанные 
              с использованием Сайта.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">6. Интеллектуальная собственность</h2>
            <p>
              Все материалы Сайта (тексты, изображения, дизайн) являются собственностью 
              Администрации или используются с разрешения правообладателей.
            </p>
            <p>
              Standoff 2, логотипы и связанные товарные знаки являются собственностью 
              Axlebolt Ltd. Использование этих материалов на Сайте носит исключительно 
              информационный характер.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">7. Внешние ссылки</h2>
            <p>
              Сайт может содержать ссылки на внешние ресурсы. Администрация не несёт 
              ответственности за содержание, политику конфиденциальности и безопасность 
              сторонних сайтов.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">8. Ограничение ответственности</h2>
            <p>
              Администрация не несёт ответственности за:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Действия третьих лиц</li>
              <li>Недействительность или истечение срока действия промокодов</li>
              <li>Технические сбои, не зависящие от Администрации</li>
              <li>Любые прямые или косвенные убытки Пользователя</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">9. Применимое право</h2>
            <p>
              Настоящие Условия регулируются законодательством Российской Федерации. 
              Все споры разрешаются путём переговоров, а при невозможности достижения 
              согласия — в судебном порядке по месту нахождения Администрации.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">10. Изменение Условий</h2>
            <p>
              Администрация оставляет за собой право изменять настоящие Условия в любое время. 
              Продолжение использования Сайта после внесения изменений означает согласие 
              с новой редакцией Условий.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-gray-900 mt-8 mb-4">11. Контактная информация</h2>
            <p>По всем вопросам вы можете связаться с нами:</p>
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
