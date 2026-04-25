'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'

/**
 * Editorial header for SO2Guide — designed to feel like the masthead
 * of a print zine rather than a generic SaaS top-bar.
 *
 * Structure:
 *   - left: monogram block (filled black square with monospaced "S/2"
 *     and the word "GUIDE" underneath, like a print logo)
 *   - middle: a thin "issue line" with date and edition number on
 *     wide screens — disappears on mobile
 *   - right: nav links rendered in mono caps with an animated
 *     orange underline on the active route
 *
 * The visual signature of the whole site is the combination of
 * Geist Sans for prose and Geist Mono for editorial chrome — that's
 * why every label here uses `font-mono`.
 */
const NAV_ITEMS = [
  { href: '/hrc',        label: 'Главная' },
  { href: '/hrc/promo',  label: 'Промокоды' },
  { href: '/hrc/news',   label: 'Новости' },
  { href: '/hrc/guides', label: 'Гайды' },
]

// Static issue number for the print-magazine vibe. We bump it
// manually whenever we ship a meaningful content batch — it has no
// runtime meaning beyond decoration.
const ISSUE_NUMBER = '042'

export default function SiteHeader() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  // A link is "active" when it matches exactly or is a prefix of a
  // sub-page. Plain startsWith would mark /hrc as active everywhere.
  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + '/')

  return (
    <header className="sticky top-0 z-40 bg-[#fafaf7] border-b-2 border-[#0a0a0a]">
      {/* Top thin band with the "edition" line. Pure decoration but
          gives the page that newsstand feeling on first paint. */}
      <div className="hidden md:block border-b border-[#0a0a0a]/15 bg-[#0a0a0a] text-[#fafaf7]">
        <div className="max-w-6xl mx-auto px-4 h-7 flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.2em]">
          <span>SO2Guide · Издание №{ISSUE_NUMBER}</span>
          <span className="text-[#ff6b00]">Независимый гайд по Standoff 2 · 0+</span>
          <span>tulagid.ru</span>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link
          href="/hrc"
          onClick={() => setOpen(false)}
          className="flex items-center gap-3 group"
          aria-label="SO2Guide — на главную"
        >
          <span className="relative w-10 h-10 bg-[#0a0a0a] text-[#fafaf7] flex items-center justify-center font-mono font-bold text-[15px] leading-none transition-transform group-hover:-rotate-3">
            S/2
            <span
              aria-hidden="true"
              className="absolute -bottom-1 -right-1 w-3 h-3 bg-[#ff6b00]"
            />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-bold text-[#0a0a0a] text-lg tracking-tight">
              SO2Guide
            </span>
            <span className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#737373] mt-0.5">
              standoff press
            </span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map(({ href, label }) => {
            const active = isActive(href)
            return (
              <Link
                key={href}
                href={href}
                className="relative text-sm font-mono uppercase tracking-[0.1em] text-[#0a0a0a] transition-colors hover:text-[#ff6b00]"
              >
                {label}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-1.5 left-0 right-0 h-[3px] bg-[#ff6b00] transition-transform origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </Link>
            )
          })}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="md:hidden w-10 h-10 flex items-center justify-center border border-[#0a0a0a] hover:bg-[#0a0a0a] hover:text-[#fafaf7] transition-colors"
          aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
          aria-expanded={open}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          className="md:hidden border-t border-[#0a0a0a] bg-[#fafaf7]"
        >
          <ul className="max-w-6xl mx-auto px-4 py-2 flex flex-col">
            {NAV_ITEMS.map(({ href, label }) => {
              const active = isActive(href)
              return (
                <li key={href} className="border-b border-[#0a0a0a]/10 last:border-0">
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center justify-between py-3 px-1 font-mono uppercase tracking-[0.1em] text-sm transition-colors ${
                      active ? 'text-[#ff6b00]' : 'text-[#0a0a0a]'
                    }`}
                  >
                    <span>{label}</span>
                    {active && (
                      <span className="w-2 h-2 bg-[#ff6b00]" aria-hidden="true" />
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>
      )}
    </header>
  )
}
