import Link from 'next/link'

/**
 * Editorial footer — black slab with a paper-tone interior, mirrors
 * the masthead. The "colophon" pattern is intentional: visitors who
 * scroll all the way down get a tiny print-style imprint with the
 * legal disclaimer Direct moderators look for (we are NOT Axlebolt).
 */
export default function SiteFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t-2 border-[#0a0a0a] bg-[#0a0a0a] text-[#fafaf7]">
      <div className="max-w-6xl mx-auto px-4 py-12 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="relative w-11 h-11 bg-[#fafaf7] text-[#0a0a0a] flex items-center justify-center font-mono font-bold text-base leading-none">
                S/2
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -right-1 w-3 h-3 bg-[#ff6b00]"
                />
              </span>
              <div className="leading-tight">
                <div className="font-bold text-lg">SO2Guide</div>
                <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#737373]">
                  редакция · 2026
                </div>
              </div>
            </div>
            <p className="text-sm text-[#a3a3a3] leading-relaxed max-w-md">
              Независимый редакционный гайд по игре Standoff 2. Собираем
              рабочие промокоды, разбираем патчи, пишем тактику и тренировки.
              Не аффилированы с Axlebolt Ltd. — все упомянутые товарные знаки
              принадлежат их владельцам.
            </p>
          </div>

          <FooterColumn label="Разделы">
            <FooterLink href="/hrc/promo">Промокоды</FooterLink>
            <FooterLink href="/hrc/news">Новости</FooterLink>
            <FooterLink href="/hrc/guides">Гайды</FooterLink>
          </FooterColumn>

          <FooterColumn label="Редакция">
            <FooterLink href="/about">О проекте</FooterLink>
            <FooterLink href="/contact">Контакты</FooterLink>
            <FooterLink href="/faq">Вопросы</FooterLink>
            <FooterLink href="/privacy">Конфиденциальность</FooterLink>
            <FooterLink href="/terms">Условия</FooterLink>
          </FooterColumn>
        </div>

        {/* Colophon strip — print-style imprint. */}
        <div className="mt-12 pt-6 border-t border-[#fafaf7]/15 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-[11px] font-mono uppercase tracking-[0.18em] text-[#737373]">
          <span>© {year} SO2Guide · tulagid.ru</span>
          <span className="text-[#ff6b00]">Standoff 2™ Axlebolt Ltd.</span>
          <span>Издание 0+ · фанатский ресурс</span>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div>
      <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#ff6b00] mb-4">
        {label}
      </div>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  )
}

function FooterLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  return (
    <li>
      <Link
        href={href}
        className="text-sm text-[#fafaf7] hover:text-[#ff6b00] transition-colors"
      >
        {children}
      </Link>
    </li>
  )
}
