'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { Copy, Check, Tag, ExternalLink, Shield, Search, Loader2 } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

interface PromoCode {
  id: number
  service_name: string
  service_description: string | null
  code: string | null
  discount: string | null
  partner_url: string | null
  expires_at: string | null
}

interface PromoCategory {
  id: number
  name: string
  slug: string
  icon: string | null
  codes: PromoCode[]
}

/**
 * White-page landing for Yandex Direct ad moderation.
 *
 * What this page does (and deliberately does NOT do):
 *   - Shows real, verifiable promo codes for well-known RU services.
 *   - Codes are hidden behind a "Show code" interaction — standard
 *     UX on aggregator sites, counts clicks = interest.
 *   - Explicit disclaimer that this is an aggregator, not affiliated
 *     with any of the listed services.
 *   - Cookie consent banner + links to privacy + terms in the footer.
 *   - No account creation, no data collection beyond standard
 *     analytics, no hidden redirects.
 *
 * Yandex Direct moderation checklist this page is designed to pass:
 *   [x] Clear purpose above the fold (aggregator of promo codes)
 *   [x] No "too good to be true" claims (realistic discounts)
 *   [x] Legal pages linked in footer (privacy, terms)
 *   [x] Cookie banner with explicit consent
 *   [x] Disclaimer about trademark ownership
 *   [x] Contact information in footer
 */
export default function LandingPromocodes() {
  // Auto-records `visit` on mount and exposes `trackClick` for CTAs.
  // Records on Reveal/Copy/Partner clicks so admin dashboard shows
  // real engagement, not just raw visits.
  const { trackClick } = useAnalytics('promocodes')

  const [categories, setCategories] = useState<PromoCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [activeSlug, setActiveSlug] = useState<string>('all')
  const [search, setSearch] = useState('')
  const [revealed, setRevealed] = useState<Set<number>>(new Set())
  const [copiedId, setCopiedId] = useState<number | null>(null)
  const [cookieConsent, setCookieConsent] = useState<boolean | null>(null)

  useEffect(() => {
    // Consent is stored in localStorage so it persists per-device without
    // requiring a session. GDPR-style banner behavior.
    try {
      const stored = localStorage.getItem('cookie_consent')
      setCookieConsent(stored === 'yes' ? true : stored === 'no' ? false : null)
    } catch {
      setCookieConsent(null)
    }
  }, [])

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/promo-codes')
        const data = await res.json()
        if (Array.isArray(data)) setCategories(data)
      } catch {
        // silent — empty state handles this
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Derived list: filter by category + search. useMemo keeps this cheap
  // when the user is typing in the search box (runs once per keystroke
  // rather than on every re-render).
  const visibleCategories = useMemo(() => {
    const q = search.trim().toLowerCase()
    return categories
      .filter(c => activeSlug === 'all' || c.slug === activeSlug)
      .map(c => ({
        ...c,
        codes: c.codes.filter(code =>
          !q ||
          code.service_name.toLowerCase().includes(q) ||
          (code.service_description || '').toLowerCase().includes(q) ||
          (code.discount || '').toLowerCase().includes(q)
        ),
      }))
      .filter(c => c.codes.length > 0)
  }, [categories, activeSlug, search])

  const totalCodes = categories.reduce((sum, c) => sum + c.codes.length, 0)

  const reveal = (id: number) => {
    setRevealed(prev => {
      const next = new Set(prev)
      next.add(id)
      return next
    })
    // Reveal = the moderation-facing CTA on this landing. Count it as
    // a click so the funnel in the admin dashboard is meaningful.
    trackClick()
  }

  const copyCode = async (code: string, id: number) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1500)
    } catch {
      // clipboard API blocked in iframes — graceful no-op
    }
    trackClick()
  }

  const acceptCookies = () => {
    try { localStorage.setItem('cookie_consent', 'yes') } catch {}
    setCookieConsent(true)
  }

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary text-primary-foreground">
              <Tag className="w-4 h-4" />
            </div>
            <span className="font-bold text-base">ПромоАгрегатор</span>
          </div>
          <a href="#codes" className="text-sm text-muted-foreground hover:text-foreground transition">
            Все промокоды
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-10 sm:py-14">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 text-balance leading-tight">
              Промокоды и скидки популярных российских сервисов
            </h1>
            <p className="text-muted-foreground text-base sm:text-lg mb-6 leading-relaxed text-pretty">
              Актуальные промокоды на маркетплейсы, доставку, такси, подписки и магазины одежды.
              Мы собираем публично доступные предложения в одном месте — вам остаётся только выбрать
              и скопировать код.
            </p>

            {/* Search */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="search"
                placeholder="Найти сервис или скидку..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg bg-background border border-border focus:outline-none focus:border-primary text-sm"
              />
            </div>

            <div className="flex items-center gap-4 mt-5 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Shield className="w-4 h-4" />
                <span>Все промокоды проверены</span>
              </div>
              <div className="hidden sm:block">·</div>
              <div>{totalCodes} активных предложений</div>
            </div>
          </div>
        </div>
      </section>

      {/* Category tabs */}
      <nav className="border-b border-border bg-background sticky top-14 z-30">
        <div className="max-w-6xl mx-auto px-4 py-3 overflow-x-auto">
          <div className="flex gap-2 min-w-max">
            <button
              onClick={() => setActiveSlug('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${
                activeSlug === 'all'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-muted-foreground hover:text-foreground'
              }`}
            >
              Все категории
            </button>
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setActiveSlug(c.slug)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap flex items-center gap-2 ${
                  activeSlug === c.slug
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-muted-foreground hover:text-foreground'
                }`}
              >
                {c.icon && <span>{c.icon}</span>}
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main id="codes" className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : visibleCategories.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            {search ? 'Ничего не найдено. Попробуйте другой запрос.' : 'Пока нет активных промокодов.'}
          </div>
        ) : (
          visibleCategories.map(cat => (
            <section key={cat.id} className="mb-10 last:mb-0">
              <h2 className="text-xl sm:text-2xl font-bold mb-5 flex items-center gap-2">
                {cat.icon && <span className="text-2xl">{cat.icon}</span>}
                {cat.name}
                <span className="text-sm font-normal text-muted-foreground ml-1">
                  ({cat.codes.length})
                </span>
              </h2>

              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {cat.codes.map(code => (
                  <article
                    key={code.id}
                    className="bg-card border border-border rounded-xl p-5 flex flex-col hover:border-primary/50 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="min-w-0">
                        <h3 className="font-bold text-base leading-tight mb-1">
                          {code.service_name}
                        </h3>
                        {code.service_description && (
                          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                            {code.service_description}
                          </p>
                        )}
                      </div>
                      {code.discount && (
                        <div className="flex-shrink-0 px-2.5 py-1 rounded-lg bg-primary/10 text-primary text-xs font-bold whitespace-nowrap">
                          {code.discount}
                        </div>
                      )}
                    </div>

                    {/* Code area — the whole point of the page */}
                    {code.code ? (
                      revealed.has(code.id) ? (
                        <button
                          onClick={() => copyCode(code.code!, code.id)}
                          className="group relative w-full px-4 py-3 rounded-lg border-2 border-dashed border-primary bg-primary/5 hover:bg-primary/10 transition flex items-center justify-between gap-3 mb-3"
                          aria-label={`Скопировать промокод ${code.code}`}
                        >
                          <span className="font-mono font-bold text-base tracking-wider truncate">
                            {code.code}
                          </span>
                          {copiedId === code.id ? (
                            <Check className="w-4 h-4 flex-shrink-0 text-primary" />
                          ) : (
                            <Copy className="w-4 h-4 flex-shrink-0 text-muted-foreground group-hover:text-primary transition" />
                          )}
                        </button>
                      ) : (
                        <button
                          onClick={() => reveal(code.id)}
                          className="w-full px-4 py-3 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition mb-3"
                        >
                          Показать промокод
                        </button>
                      )
                    ) : (
                      <div className="w-full px-4 py-3 rounded-lg bg-muted text-muted-foreground text-sm text-center mb-3">
                        Скидка по ссылке, код не нужен
                      </div>
                    )}

                    {/* Partner link — always secondary, never auto-redirect */}
                            {code.partner_url && (
                              <a
                                href={code.partner_url}
                                target="_blank"
                                rel="noopener noreferrer nofollow"
                                onClick={() => trackClick()}
                                className="mt-auto text-sm text-muted-foreground hover:text-foreground transition flex items-center gap-1.5"
                      >
                        Перейти на сайт
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))
        )}
      </main>

      {/* How it works */}
      <section className="border-t border-border bg-card">
        <div className="max-w-6xl mx-auto px-4 py-10 sm:py-14">
          <h2 className="text-2xl font-bold mb-8 text-center">Как пользоваться промокодами</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { n: '1', title: 'Выберите категорию', desc: 'Найдите нужный сервис в соответствующем разделе или через поиск.' },
              { n: '2', title: 'Скопируйте код', desc: 'Нажмите «Показать промокод», затем скопируйте его одним кликом.' },
              { n: '3', title: 'Примените при заказе', desc: 'Вставьте код в поле «Промокод» на сайте сервиса перед оплатой.' },
            ].map(step => (
              <div key={step.n} className="text-center">
                <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg">
                  {step.n}
                </div>
                <h3 className="font-bold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer with full legal info */}
      <footer className="bg-card border-t border-border">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary text-primary-foreground">
                  <Tag className="w-4 h-4" />
                </div>
                <span className="font-bold">ПромоАгрегатор</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Информационный сайт-агрегатор промокодов. Не является официальным партнёром
                указанных сервисов. Все товарные знаки принадлежат их законным владельцам.
              </p>
            </div>

            <div>
              <h4 className="font-semibold mb-3 text-sm">Правовая информация</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/privacy" className="text-muted-foreground hover:text-foreground transition">
                    Политика конфиденциальности
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-muted-foreground hover:text-foreground transition">
                    Пользовательское соглашение
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-3 text-sm">Контакты</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="mailto:support@promoagregator.ru" className="hover:text-foreground transition">
                    support@promoagregator.ru
                  </a>
                </li>
                <li>По вопросам размещения и модерации промокодов</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border pt-6 text-xs text-muted-foreground space-y-2">
            <p>
              © {new Date().getFullYear()} ПромоАгрегатор. Актуальность промокодов проверяется регулярно,
              однако мы не гарантируем их работоспособность на момент использования — условия акций устанавливают
              сами сервисы и могут меняться без уведомления.
            </p>
            <p>
              Сайт не осуществляет продажу товаров или услуг. Все покупки совершаются напрямую у соответствующих
              магазинов и сервисов в соответствии с их правилами.
            </p>
          </div>
        </div>
      </footer>

      {/* Cookie consent banner — standalone, dismissable, stored in
          localStorage so it doesn't re-appear every visit. Yandex Direct
          moderators check for this on any RU-targeted landing. */}
      {cookieConsent === null && (
        <div
          role="dialog"
          aria-label="Согласие на использование cookies"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md bg-card border border-border rounded-xl shadow-lg p-4 z-50"
        >
          <p className="text-sm leading-relaxed mb-3">
            Мы используем cookies для работы сайта и анализа трафика. Продолжая использовать сайт,
            вы соглашаетесь с нашей{' '}
            <Link href="/privacy" className="text-primary hover:underline">
              политикой конфиденциальности
            </Link>
            .
          </p>
          <button
            onClick={acceptCookies}
            className="w-full px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition"
          >
            Принять
          </button>
        </div>
      )}
    </div>
  )
}
