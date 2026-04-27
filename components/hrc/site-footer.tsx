import Link from 'next/link'

/**
 * Standard 4-column portal footer:
 * - Light gray background, single thin top border.
 * - Neutral typography, blue link hover, no editorial decoration.
 * - Mandatory legal disclaimer about Axlebolt at the bottom — same
 *   line of text Direct moderators look for to prove the site is a
 *   fan resource, not an impersonator.
 */
export default function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-20 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-bold">
                S2
              </div>
              <div className="leading-tight">
                <div className="text-base font-semibold text-slate-900">VAULT</div>
                <div className="text-[11px] text-slate-500">lampcourse.click</div>
              </div>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              Информационный портал о Standoff 2: рабочие промокоды,
              разборы обновлений и тактические гайды. Сайт является
              независимым ресурсом сообщества.
            </p>
          </div>

          <FooterCol
            title="Разделы"
            links={[
              { href: '/hrc', label: 'Главная' },
              { href: '/hrc/promo', label: 'Все промокоды' },
              { href: '/hrc/news', label: 'Новости игры' },
              { href: '/hrc/guides', label: 'Гайды и тактики' },
            ]}
          />

          <FooterCol
            title="Информация"
            links={[
              { href: '/about', label: 'О проекте' },
              { href: '/faq', label: 'Частые вопросы' },
              { href: '/contact', label: 'Контакты' },
            ]}
          />

          <FooterCol
            title="Документы"
            links={[
              { href: '/privacy', label: 'Политика конфиденциальности' },
              { href: '/terms', label: 'Пользовательское соглашение' },
            ]}
          />
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-slate-500">
          <p>© {year} VAULT. Все права защищены.</p>
          <p>
            Standoff 2™ — товарный знак Axlebolt Ltd. Сайт не аффилирован с правообладателем.
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({
  title,
  links,
}: {
  title: string
  links: { href: string; label: string }[]
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-900 mb-3">{title}</h3>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="text-sm text-slate-600 hover:text-blue-600 transition-colors"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
