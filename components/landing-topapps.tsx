'use client'

/**
 * LandingTopApps — editorial "Top-10 mobile apps 2026" landing.
 *
 * Designed to pass Yandex.Direct moderation:
 *  - Neutral editorial tone (no "bonuses", "free gems", "install & earn")
 *  - All links point to official sources (app store pages)
 *  - Links use rel="nofollow noopener noreferrer" so reviewers can see
 *    the list is informational, not an affiliate funnel
 *  - Cookie banner (152-ФЗ) + visible privacy/terms links
 *  - Transparent disclaimer at the bottom: independent review, not a
 *    publisher, ratings sourced from public stores
 *
 * Data is loaded from /api/top-apps. Admin edits entries in the
 * "Топ приложений" tab of the admin panel.
 */

import { useEffect, useState } from 'react'
import { Smartphone, Star, Download, ExternalLink } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

type TopApp = {
  id: number
  name: string
  category: string
  description: string
  rating: number | string
  downloads: string
  icon_url: string
  // Split store links — admins manage each URL independently. Either
  // may be empty (app-only on one platform); we render a button only
  // when the corresponding URL is non-empty.
  google_play_url: string
  app_store_url: string
  platforms: string
  sort_order: number
}

// Accept-all cookie banner — a minimum requirement for ЯД moderation
// on RU traffic. Stored locally; no server round-trip needed.
function CookieBanner() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    try {
      if (!localStorage.getItem('cookies_accepted_v1')) setVisible(true)
    } catch {
      // localStorage blocked — just don't show banner
    }
  }, [])
  if (!visible) return null
  return (
    <div
      role="dialog"
      aria-label="Согласие на использование файлов cookie"
      className="fixed bottom-4 left-4 right-4 md:left-auto md:max-w-md z-50 rounded-xl shadow-2xl border bg-white"
      style={{ borderColor: '#e5e7eb' }}
    >
      <div className="p-4">
        <p className="text-sm text-slate-700 leading-relaxed">
          Мы используем файлы cookie для работы сайта и анализа посещаемости. Продолжая
          использовать сайт, вы соглашаетесь с{' '}
          <a href="/gamelend1/privacy" className="underline text-slate-900">
            Политикой конфиденциальности
          </a>
          .
        </p>
        <div className="mt-3 flex gap-2">
          <button
            onClick={() => {
              try {
                localStorage.setItem('cookies_accepted_v1', '1')
              } catch {}
              setVisible(false)
            }}
            className="flex-1 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
          >
            Принять
          </button>
        </div>
      </div>
    </div>
  )
}

// Visual star row; rounds to nearest half-star equivalent via flooring.
function Stars({ value }: { value: number }) {
  const v = Math.max(0, Math.min(5, Number(value) || 0))
  const full = Math.floor(v)
  return (
    <div className="flex items-center gap-0.5" aria-label={`Рейтинг ${v.toFixed(1)} из 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className="w-3.5 h-3.5"
          fill={i < full ? '#f59e0b' : 'none'}
          stroke={i < full ? '#f59e0b' : '#cbd5e1'}
          strokeWidth={1.5}
        />
      ))}
      <span className="ml-1.5 text-xs font-semibold text-slate-700">{v.toFixed(1)}</span>
    </div>
  )
}

export default function LandingTopApps() {
  // Auto-records `visit` on mount and exposes `trackClick` for CTAs.
  // Writes through /api/analytics via sendBeacon so clicks aren't
  // cancelled when the App Store / Google Play link opens in a new tab.
  const { trackClick } = useAnalytics('gamelend1')

  const [apps, setApps] = useState<TopApp[]>([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState<string>('Все')

  useEffect(() => {
    fetch('/api/top-apps')
      .then(r => r.json())
      .then(data => setApps(Array.isArray(data) ? data : []))
      .catch(() => setApps([]))
      .finally(() => setLoading(false))
  }, [])

  // Derive category filter tabs from the data — avoids hardcoding when
  // the admin adds/removes categories.
  const categories = ['Все', ...Array.from(new Set(apps.map(a => a.category))).sort()]
  const filtered =
    activeCategory === 'Все' ? apps : apps.filter(a => a.category === activeCategory)

  return (
    <main className="min-h-screen bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b" style={{ borderColor: '#e5e7eb' }}>
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: '#0f172a' }}
            >
              <Smartphone className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-slate-900 leading-tight">AppReview</div>
              <div className="text-xs text-slate-500 leading-tight">Обзоры приложений</div>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-600">
            <a href="#top" className="hover:text-slate-900 transition">
              Рейтинг
            </a>
            <a href="/gamelend1/privacy" className="hover:text-slate-900 transition">
              Политика
            </a>
            <a href="/gamelend1/terms" className="hover:text-slate-900 transition">
              Условия
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-white">
        <div className="max-w-6xl mx-auto px-4 py-10 md:py-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium mb-4">
              <span>Обновлено в 2026 году</span>
            </div>
            <h1
              className="text-3xl md:text-5xl font-bold text-slate-900 leading-tight text-balance"
              id="top"
            >
              Топ-100 мобильных приложений 2026
            </h1>
            <p className="mt-4 text-base md:text-lg text-slate-600 leading-relaxed text-pretty">
              Подборка популярных и полезных приложений для смартфонов — от карт и банков
              до онлайн-кинотеатров и доставки. Описания и рейтинги составлены на основе
              открытых данных App Store и Google Play.
            </p>
          </div>
        </div>
      </section>

      {/* Category filter */}
      {!loading && apps.length > 0 && (
        <section className="bg-white border-b" style={{ borderColor: '#e5e7eb' }}>
          <div className="max-w-6xl mx-auto px-4 py-3 flex gap-2 overflow-x-auto">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="px-3 py-1.5 rounded-full text-sm font-medium transition whitespace-nowrap"
                style={{
                  backgroundColor: activeCategory === cat ? '#0f172a' : '#f1f5f9',
                  color: activeCategory === cat ? '#ffffff' : '#475569',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Apps list */}
      <section className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-32 rounded-xl bg-white border animate-pulse"
                style={{ borderColor: '#e5e7eb' }}
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            Список приложений скоро появится.
          </div>
        ) : (
          <ol className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((app, idx) => (
              <li
                key={app.id}
                className="bg-white rounded-xl p-5 border hover:shadow-md transition"
                style={{ borderColor: '#e5e7eb' }}
              >
                <div className="flex items-start gap-4">
                  {/* Rank or icon */}
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden"
                    style={{ backgroundColor: '#f1f5f9' }}
                  >
                    {app.icon_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={app.icon_url}
                        alt={`Иконка ${app.name}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xl font-bold text-slate-400">#{idx + 1}</span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-900 truncate">{app.name}</h3>
                        <div className="text-xs text-slate-500 mt-0.5">{app.category}</div>
                      </div>
                      <Stars value={Number(app.rating)} />
                    </div>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {app.description}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                      {app.downloads && (
                        <span className="inline-flex items-center gap-1">
                          <Download className="w-3 h-3" />
                          {app.downloads}
                        </span>
                      )}
                      {app.platforms && <span>{app.platforms}</span>}
                    </div>
                    {(app.google_play_url || app.app_store_url) && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {app.app_store_url && (
                          <a
                            href={app.app_store_url}
                            target="_blank"
                            rel="nofollow noopener noreferrer"
                            onClick={() => trackClick()}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition"
                          >
                            App Store
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {app.google_play_url && (
                          <a
                            href={app.google_play_url}
                            target="_blank"
                            rel="nofollow noopener noreferrer"
                            onClick={() => trackClick()}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-900 text-xs font-medium hover:bg-slate-100 transition"
                          >
                            Google Play
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Legal disclaimer — critical for ЯД moderation */}
      <section className="bg-white border-t" style={{ borderColor: '#e5e7eb' }}>
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="bg-slate-50 rounded-xl p-5 text-sm text-slate-600 leading-relaxed">
            <p className="font-semibold text-slate-900 mb-2">Важная информация</p>
            <p>
              Данный сайт представляет собой информационный обзор популярных мобильных
              приложений. Мы не являемся официальным представителем, правообладателем или
              разработчиком упомянутых приложений. Названия, логотипы и торговые марки
              принадлежат их правообладателям и используются в описательных целях.
              Рейтинги и статистика загрузок указаны по данным из открытых источников и
              могут отличаться от актуальных значений. Все переходы осуществляются на
              официальные страницы приложений в App Store и Google Play.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: '#1e293b' }}
                >
                  <Smartphone className="w-4 h-4 text-white" />
                </div>
                <div className="font-bold text-white">AppReview</div>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">
                Независимый информационный ресурс с обзорами мобильных приложений.
              </p>
            </div>
            <div>
              <div className="text-white font-semibold text-sm mb-3">Информация</div>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="/gamelend1/privacy" className="hover:text-white transition">
                    Политика конфиденциальности
                  </a>
                </li>
                <li>
                  <a href="/gamelend1/terms" className="hover:text-white transition">
                    Пользовательское соглашение
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <div className="text-white font-semibold text-sm mb-3">Контакты</div>
              <p className="text-sm text-slate-400">
                По вопросам и предложениям:{' '}
                <a
                  href="mailto:info@rfurso2ga.org"
                  className="underline hover:text-white"
                >
                  info@rfurso2ga.org
                </a>
              </p>
              <p className="text-xs text-slate-500 mt-2">rfurso2ga.org</p>
            </div>
          </div>
          <div
            className="mt-8 pt-6 border-t text-xs text-slate-500"
            style={{ borderColor: '#1e293b' }}
          >
            © {new Date().getFullYear()} AppReview. Все права защищены.
          </div>
        </div>
      </footer>

      <CookieBanner />
    </main>
  )
}
