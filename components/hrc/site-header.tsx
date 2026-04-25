'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X, Gift, Newspaper, BookOpen, Home } from 'lucide-react'

/**
 * Top navigation shared across the entire /hrc site.
 *
 * Sticky on scroll, collapses to a hamburger menu under 768px so the
 * mobile-first traffic from Direct (which is ~80% of our visitors)
 * sees a clean header. Active link is underlined with the brand
 * accent — that single color cue is enough to communicate location
 * without the visual noise of a breadcrumb.
 */
const NAV_ITEMS = [
  { href: '/hrc',        label: 'Главная',    icon: Home },
  { href: '/hrc/promo',  label: 'Промокоды', icon: Gift },
  { href: '/hrc/news',   label: 'Новости',    icon: Newspaper },
  { href: '/hrc/guides', label: 'Гайды',      icon: BookOpen },
]

export default function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // A link is "active" if the current path is exactly it or starts
  // with it followed by a slash. Plain `startsWith` would mark the
  // /hrc home as active for every sub-page.
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + '/')

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link
          href="/hrc"
          className="flex items-center gap-2 font-semibold text-slate-900"
          onClick={() => setOpen(false)}
        >
          <span className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center text-white font-bold text-sm">
            S2
          </span>
          <span className="text-lg">Standoff Hub</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive(href)
                  ? 'text-orange-600 bg-orange-50'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={open}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <nav className="md:hidden border-t border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 py-2 flex flex-col">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-3 rounded-lg text-base font-medium transition-colors ${
                  isActive(href)
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Icon size={20} />
                {label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
