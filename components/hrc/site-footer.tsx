import Link from 'next/link'

/**
 * Public footer for /hrc. Intentionally minimal — links to the legal
 * pages we already have on /privacy, /terms and /contact, plus a
 * disclaimer that this is a fan resource (we are not affiliated with
 * Axlebolt). The disclaimer matters for Direct's moderation: they
 * reject sites that imply official partnership.
 */
export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2 font-semibold text-slate-900 mb-3">
              <span className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-sm">
                S2
              </span>
              <span>Standoff Hub</span>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Фанатский ресурс с актуальными промокодами, гайдами и новостями
              для игры Standoff 2. Не является официальным сайтом Axlebolt.
            </p>
          </div>

          <div>
            <div className="text-sm font-semibold text-slate-900 mb-3">
              Разделы
            </div>
            <ul className="space-y-2 text-sm">
              <li><Link href="/hrc/promo"  className="text-slate-600 hover:text-orange-600">Промокоды</Link></li>
              <li><Link href="/hrc/news"   className="text-slate-600 hover:text-orange-600">Новости</Link></li>
              <li><Link href="/hrc/guides" className="text-slate-600 hover:text-orange-600">Гайды и статьи</Link></li>
            </ul>
          </div>

          <div>
            <div className="text-sm font-semibold text-slate-900 mb-3">
              Информация
            </div>
            <ul className="space-y-2 text-sm">
              <li><Link href="/about"   className="text-slate-600 hover:text-orange-600">О проекте</Link></li>
              <li><Link href="/contact" className="text-slate-600 hover:text-orange-600">Контакты</Link></li>
              <li><Link href="/privacy" className="text-slate-600 hover:text-orange-600">Конфиденциальность</Link></li>
              <li><Link href="/terms"   className="text-slate-600 hover:text-orange-600">Условия использования</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200 text-xs text-slate-500">
          © {new Date().getFullYear()} Standoff Hub. Все права на игру Standoff 2
          принадлежат компании Axlebolt Ltd.
        </div>
      </div>
    </footer>
  )
}
