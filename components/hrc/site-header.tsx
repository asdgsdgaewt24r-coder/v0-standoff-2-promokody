'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X, Search } from 'lucide-react'

const NAV = [
  { href: '/hrc', label: 'Главная' },
  { href: '/hrc/promo', label: 'Промокоды' },
  { href: '/hrc/news', label: 'Новости' },
  { href: '/hrc/guides', label: 'Гайды' },
]

/**
 * Standard official portal header.
 * - White background, single subtle bottom border, sticky.
 * - Blue accent on hover/active link with a small pill background
 *   for active state (no exotic underlines).
 * - Logo: blue square with "S2" + portal name + tagline. Familiar
 *   pattern from large RU gaming portals — no editorial gimmicks.
 */
export default function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // Active state matches both the exact route and any nested route
  // (e.g. /hrc/promo/abc still highlights the "Промокоды" tab).
  const isActive = (href: string) => {
    if (href === '/hrc') return pathname === '/hrc'
    return pathname === href || pathname.startsWith(href + '/')
  }

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/hrc"
          onClick={() => setOpen(false)}
          className="flex items-center gap-2.5 text-slate-900 hover:text-blue-600 transition-colors"
          aria-label="SO2Guide — на главную"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-blue-600 text-white text-sm font-bold">
            S2
          </div>
          <div className="leading-tight">
            <div className="text-base font-semibold">SO2Guide</div>
            <div className="text-[11px] text-slate-500">Гайды и промокоды Standoff 2</div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1" aria-label="Главная навигация">
          {NAV.map((item) => {
            const active = isActive(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={
                  'px-3 py-2 text-sm font-medium rounded-md transition-colors ' +
                  (active
                    ? 'text-blue-600 bg-blue-50'
                    : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50')
                }
              >
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="hidden md:flex items-center">
          <Link
            href="/hrc/promo"
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            <Search className="h-4 w-4" />
            Найти код
          </Link>
        </div>

        <button
          type="button"
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <nav className="mx-auto max-w-6xl flex flex-col py-2 px-4 sm:px-6" aria-label="Мобильная навигация">
            {NAV.map((item) => {
              const active = isActive(item.href)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? 'page' : undefined}
                  className={
                    'rounded-md px-3 py-3 text-sm font-medium ' +
                    (active
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-slate-700 hover:bg-slate-50')
                  }
                >
                  {item.label}
                </Link>
              )
            })}
            <Link
              href="/hrc/promo"
              onClick={() => setOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-3 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Search className="h-4 w-4" />
              Найти промокод
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
