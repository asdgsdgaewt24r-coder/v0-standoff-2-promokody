'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Flame, Target, Users, Trophy, Gamepad2 } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

// HRC ("Hard Rank Club") — editorial / brutalist esports-poster landing
// for Standoff 2. Light cream background, navy typography, electric
// yellow accents. Deliberately the opposite of the `landl` landing
// (dark minimalism + red accents) so the admin can A/B two distinct
// visual styles without one looking like a reskin of the other.
//
// All copy pulls from /api/hrc-settings (public GET). The component
// renders a neutral skeleton while loading so the page doesn't flash
// empty text. Admin edits apply within seconds (next request re-fetches).

interface HrcSettings {
  badge_text: string
  title_line_1: string
  title_line_2: string
  subtitle: string
  cta_text: string
  cta_url: string
  cta_note: string
  stat_1_value: string
  stat_1_label: string
  stat_2_value: string
  stat_2_label: string
  stat_3_value: string
  stat_3_label: string
  stat_4_value: string
  stat_4_label: string
  feature_1_title: string
  feature_1_desc: string
  feature_2_title: string
  feature_2_desc: string
  feature_3_title: string
  feature_3_desc: string
  feature_4_title: string
  feature_4_desc: string
  bottom_title: string
  bottom_subtitle: string
  bottom_cta_text: string
  bottom_cta_url: string
}

// Displayed until /api/hrc-settings responds. Values match the DB
// defaults so the layout doesn't jump when real data arrives.
const FALLBACK: HrcSettings = {
  badge_text: 'Standoff 2 · Сообщество',
  title_line_1: 'HRC',
  title_line_2: 'Тренируйся как про',
  subtitle:
    'Клановый центр Standoff 2: гайды, спарринги, турниры и свежая мета. Всё в одном канале.',
  cta_text: 'Вступить в HRC',
  cta_url: 'https://t.me/global_news_so2',
  cta_note: 'Бесплатно. Без регистрации.',
  stat_1_value: '42K',
  stat_1_label: 'Игроков в клане',
  stat_2_value: '680',
  stat_2_label: 'Матчей в неделю',
  stat_3_value: '#1',
  stat_3_label: 'В рейтинге RU',
  stat_4_value: '24/7',
  stat_4_label: 'Активный чат',
  feature_1_title: 'Ежедневные спарринги',
  feature_1_desc: 'Собранные лобби, MMR-балансер, разбор игр после каждой серии.',
  feature_2_title: 'Гайды от про-игроков',
  feature_2_desc: 'Раскладки гранат, смоки, позиционка на всех актуальных картах.',
  feature_3_title: 'Турниры с призами',
  feature_3_desc: 'Клановые кубки каждую неделю — золото, скины и место в составе.',
  feature_4_title: 'Сквад-поиск',
  feature_4_desc: 'Находи напарников своего уровня и собирай фулл-стек за минуту.',
  bottom_title: 'Готов апнуть ранг?',
  bottom_subtitle: 'Присоединяйся к HRC — и перестань тащить соло.',
  bottom_cta_text: 'Открыть канал',
  bottom_cta_url: 'https://t.me/global_news_so2',
}

// Palette — 4 colors total, well within the 3-5 guideline:
//   cream  #fef9c3   background
//   navy   #0f172a   primary text / dark sections
//   cobalt #2563eb   primary accent (numbered badges, links)
//   yellow #facc15   hero accent / CTA background
const CREAM = '#fef9c3'
const NAVY = '#0f172a'
const COBALT = '#2563eb'
const YELLOW = '#facc15'
const INK = '#1e293b'

const FEATURE_ICONS = [Target, Flame, Trophy, Users] as const

export default function LandingHrc() {
  const [s, setS] = useState<HrcSettings>(FALLBACK)
  const { trackClick } = useAnalytics('hrc')

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch('/api/hrc-settings', { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        if (cancelled || !data || typeof data !== 'object' || !data.title_line_1) return
        // Merge over fallback so a freshly-created row with any missing
        // column doesn't render an empty string.
        setS({ ...FALLBACK, ...data })
      } catch {
        // silent — fallback stays
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const features = [
    { title: s.feature_1_title, desc: s.feature_1_desc },
    { title: s.feature_2_title, desc: s.feature_2_desc },
    { title: s.feature_3_title, desc: s.feature_3_desc },
    { title: s.feature_4_title, desc: s.feature_4_desc },
  ]

  const stats = [
    { value: s.stat_1_value, label: s.stat_1_label },
    { value: s.stat_2_value, label: s.stat_2_label },
    { value: s.stat_3_value, label: s.stat_3_label },
    { value: s.stat_4_value, label: s.stat_4_label },
  ]

  const [agreed, setAgreed] = useState(false)
  const [cookieConsent, setCookieConsent] = useState<boolean | null>(null)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('cookie_consent')
      setCookieConsent(stored === 'yes' ? true : stored === 'no' ? false : null)
    } catch {
      setCookieConsent(null)
    }
  }, [])

  const acceptCookies = () => {
    try { localStorage.setItem('cookie_consent', 'yes') } catch {}
    setCookieConsent(true)
  }

  return (
    <div
      className="min-h-screen font-sans"
      style={{ background: CREAM, color: NAVY }}
    >
      {/* Top info bar — Yandex Direct compliance: clear site purpose */}
      <div
        className="text-xs text-center py-2 font-medium tracking-wide border-b"
        style={{ background: NAVY, borderColor: NAVY, color: CREAM }}
      >
        Независимый игровой портал Standoff 2 — информационный контент в открытом доступе · 0+
      </div>

      {/* Marquee tape — editorial touch, repeating wordmark */}
      <div
        className="border-y overflow-hidden"
        style={{ borderColor: NAVY, background: NAVY, color: CREAM }}
      >
        <div className="flex items-center gap-6 py-2.5 text-xs font-mono font-bold uppercase tracking-[0.25em] whitespace-nowrap animate-[marquee_30s_linear_infinite]">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="flex items-center gap-6">
              HRC · Standoff 2 · Клан {'//'} Ранги {'//'} Турниры {'//'} Спарринги
              <span style={{ color: YELLOW }}>★</span>
            </span>
          ))}
        </div>
      </div>

      {/* Header */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{
          background: CREAM,
          borderColor: NAVY,
        }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 flex items-center justify-center font-black text-sm"
              style={{
                background: NAVY,
                color: YELLOW,
                transform: 'rotate(-4deg)',
              }}
            >
              HRC
            </div>
            <div className="leading-none">
              <div className="font-black text-base uppercase tracking-tight" style={{ color: NAVY }}>
                Hard Rank Club
              </div>
              <div className="text-[10px] font-mono uppercase tracking-widest" style={{ color: INK, opacity: 0.6 }}>
                Standoff 2 · Est. 2026
              </div>
            </div>
          </div>
          <a
            href="/admin"
            className="text-xs font-bold font-mono uppercase tracking-widest border-b-2 pb-0.5 transition-opacity hover:opacity-60"
            style={{ borderColor: NAVY, color: NAVY }}
          >
            Войти
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Diagonal decor stripes */}
        <div
          aria-hidden
          className="absolute -right-24 top-10 w-[480px] h-16 pointer-events-none hidden lg:block"
          style={{
            background: YELLOW,
            transform: 'rotate(-6deg)',
            boxShadow: `8px 8px 0 ${NAVY}`,
          }}
        />
        <div
          aria-hidden
          className="absolute -right-16 top-36 w-[360px] h-3 pointer-events-none hidden lg:block"
          style={{
            background: COBALT,
            transform: 'rotate(-6deg)',
          }}
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20 sm:pt-24 sm:pb-28">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] mb-8 border-2"
            style={{ borderColor: NAVY, background: CREAM, color: NAVY }}
          >
            <span
              className="w-2 h-2 rounded-full"
              style={{ background: COBALT }}
            />
            {s.badge_text}
          </div>

          {/* Title — line 1 (filled) + line 2 (outlined). Editorial sprawl. */}
          <h1 className="font-black uppercase leading-[0.85] tracking-tight text-balance">
            <span
              className="block text-[18vw] sm:text-[14vw] lg:text-[180px]"
              style={{ color: NAVY, fontStyle: 'italic' }}
            >
              {s.title_line_1}
            </span>
            <span
              className="block text-[9vw] sm:text-[7vw] lg:text-[96px] mt-1 sm:mt-3"
              style={{
                color: 'transparent',
                WebkitTextStroke: `2px ${NAVY}`,
              }}
            >
              {s.title_line_2}
            </span>
          </h1>

          <p
            className="mt-8 max-w-xl text-base sm:text-lg leading-relaxed text-pretty"
            style={{ color: INK }}
          >
            {s.subtitle}
          </p>

          {/* Agreement checkbox — Yandex Direct compliance */}
          <label className="mt-10 flex items-start gap-3 cursor-pointer max-w-xl">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="w-5 h-5 mt-0.5 flex-shrink-0 accent-[#2563eb]"
            />
            <span className="text-sm leading-relaxed" style={{ color: INK }}>
              Согласен с{' '}
              <Link href="/privacy" className="font-bold hover:underline" style={{ color: COBALT }}>
                политикой конфиденциальности
              </Link>{' '}
              и{' '}
              <Link href="/terms" className="font-bold hover:underline" style={{ color: COBALT }}>
                условиями использования
              </Link>
            </span>
          </label>

          {/* CTA cluster — yellow block with offset navy shadow */}
          <div className="mt-5 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <a
              href={agreed ? s.cta_url : '#'}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => {
                if (!agreed) {
                  e.preventDefault()
                  alert('Пожалуйста, примите условия использования')
                } else {
                  trackClick()
                }
              }}
              className="group inline-flex items-center gap-3 px-7 py-4 font-black uppercase text-base sm:text-lg tracking-wide transition-all"
              style={{
                background: agreed ? YELLOW : '#e5e5e5',
                color: agreed ? NAVY : '#999',
                border: `2px solid ${agreed ? NAVY : '#ccc'}`,
                boxShadow: agreed ? `6px 6px 0 0 ${NAVY}` : 'none',
                cursor: agreed ? 'pointer' : 'not-allowed',
              }}
            >
              {s.cta_text}
              <ArrowUpRight className="w-5 h-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>

            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-widest" style={{ color: INK }}>
              <Gamepad2 className="w-4 h-4" style={{ color: COBALT }} />
              {s.cta_note}
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip — asymmetric grid with rotated accent */}
      <section
        className="border-y-2"
        style={{ borderColor: NAVY, background: NAVY, color: CREAM }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="relative">
                <div
                  className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] mb-3 flex items-center gap-2"
                  style={{ color: YELLOW }}
                >
                  <span>/{String(i + 1).padStart(2, '0')}</span>
                  <span className="h-px flex-1" style={{ background: YELLOW, opacity: 0.5 }} />
                </div>
                <div
                  className="text-5xl sm:text-6xl font-black leading-none tracking-tighter"
                  style={{ fontStyle: 'italic', color: CREAM }}
                >
                  {stat.value}
                </div>
                <div className="mt-3 text-xs font-mono uppercase tracking-wider" style={{ color: CREAM, opacity: 0.7 }}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features — brutalist cards with hard borders + offset shadows */}
      <section className="py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Section header */}
          <div className="flex items-end justify-between mb-10 sm:mb-14 gap-4">
            <div>
              <div
                className="text-xs font-mono font-bold uppercase tracking-[0.25em] mb-2"
                style={{ color: COBALT }}
              >
                / Что внутри
              </div>
              <h2
                className="text-4xl sm:text-5xl lg:text-6xl font-black uppercase leading-[0.9] tracking-tight"
                style={{ color: NAVY, fontStyle: 'italic' }}
              >
                Набор
                <br />
                чемпиона
              </h2>
            </div>
            <div
              className="hidden sm:block font-mono text-[11px] font-bold uppercase tracking-widest pb-2"
              style={{ color: INK, opacity: 0.6 }}
            >
              04 модуля
            </div>
          </div>

          {/* Cards grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-7">
            {features.map((f, i) => {
              const Icon = FEATURE_ICONS[i] ?? Target
              return (
                <div
                  key={i}
                  className="relative p-6 sm:p-7 transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
                  style={{
                    background: CREAM,
                    border: `2px solid ${NAVY}`,
                    boxShadow: `6px 6px 0 0 ${NAVY}`,
                  }}
                >
                  {/* Number tag */}
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className="font-mono text-xs font-bold uppercase tracking-[0.2em] px-2 py-1"
                      style={{ background: NAVY, color: YELLOW }}
                    >
                      № {String(i + 1).padStart(2, '0')}
                    </div>
                    <div
                      className="w-11 h-11 flex items-center justify-center"
                      style={{
                        background: i % 2 === 0 ? YELLOW : COBALT,
                        border: `2px solid ${NAVY}`,
                        color: NAVY,
                      }}
                    >
                      <Icon className="w-5 h-5" strokeWidth={2.5} />
                    </div>
                  </div>

                  <h3
                    className="text-xl sm:text-2xl font-black uppercase leading-tight mb-3 tracking-tight"
                    style={{ color: NAVY }}
                  >
                    {f.title}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed" style={{ color: INK }}>
                    {f.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA — inverted dark section with big type */}
      <section
        className="relative overflow-hidden border-t-2"
        style={{ background: NAVY, borderColor: NAVY, color: CREAM }}
      >
        {/* Corner accent */}
        <div
          aria-hidden
          className="absolute -left-16 -bottom-10 w-[360px] h-24 pointer-events-none"
          style={{
            background: YELLOW,
            transform: 'rotate(-8deg)',
          }}
        />
        <div
          aria-hidden
          className="absolute left-12 -bottom-4 w-[220px] h-2 pointer-events-none"
          style={{ background: COBALT, transform: 'rotate(-8deg)' }}
        />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28 text-center">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] mb-7 border-2"
            style={{ borderColor: YELLOW, color: YELLOW }}
          >
            <Flame className="w-3 h-3" />
            Присоединяйся
          </div>
          <h2
            className="text-5xl sm:text-7xl lg:text-8xl font-black uppercase leading-[0.9] tracking-tight text-balance max-w-3xl mx-auto"
            style={{ fontStyle: 'italic' }}
          >
            {s.bottom_title}
          </h2>
          <p className="mt-7 text-base sm:text-lg max-w-lg mx-auto leading-relaxed" style={{ color: CREAM, opacity: 0.75 }}>
            {s.bottom_subtitle}
          </p>
          <a
            href={s.bottom_cta_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackClick()}
            className="mt-10 inline-flex items-center gap-3 px-8 py-4 font-black uppercase text-base sm:text-lg tracking-wide transition-transform active:translate-x-1 active:translate-y-1"
            style={{
              background: YELLOW,
              color: NAVY,
              border: `2px solid ${YELLOW}`,
              boxShadow: `6px 6px 0 0 ${COBALT}`,
            }}
          >
            {s.bottom_cta_text}
            <ArrowUpRight className="w-5 h-5" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer
        className="border-t-2 py-10"
        style={{ borderColor: NAVY, background: CREAM, color: NAVY }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-10">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-8 h-8 flex items-center justify-center font-black text-[10px]"
                  style={{
                    background: NAVY,
                    color: YELLOW,
                    transform: 'rotate(-4deg)',
                  }}
                >
                  HRC
                </div>
                <span className="font-black text-sm uppercase tracking-tight">Hard Rank Club</span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: INK, opacity: 0.7 }}>
                Информационный портал для игроков Standoff 2. Не является официальным ресурсом Axlebolt. Возрастное ограничение: 0+.
              </p>
            </div>

            <div>
              <h4 className="text-[11px] font-mono font-bold uppercase tracking-widest mb-3" style={{ color: COBALT }}>
                / Документы
              </h4>
              <ul className="space-y-1.5 text-sm font-medium">
                <li>
                  <Link href="/privacy" className="border-b-2 border-transparent hover:border-current transition-colors">
                    Политика конфиденциальности
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="border-b-2 border-transparent hover:border-current transition-colors">
                    Условия использования
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-mono font-bold uppercase tracking-widest mb-3" style={{ color: COBALT }}>
                / Контакты
              </h4>
              <ul className="space-y-1.5 text-sm font-medium">
                <li>
                  <a
                    href="mailto:support@ghrso2sa.org"
                    className="border-b-2 border-transparent hover:border-current transition-colors"
                  >
                    support@ghrso2sa.org
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div
            className="mt-10 pt-5 border-t text-[10px] font-mono uppercase tracking-widest flex flex-col sm:flex-row justify-between gap-2"
            style={{ borderColor: NAVY, color: INK, opacity: 0.5 }}
          >
            <span>© 2026 HRC — Hard Rank Club</span>
            <span>Standoff 2™ — торговая марка Axlebolt</span>
          </div>
          <div className="mt-4 text-[10px] leading-relaxed" style={{ color: INK, opacity: 0.5 }}>
            Сайт носит исключительно информационный характер. Мы не осуществляем продажу товаров или услуг и не собираем персональные данные, кроме стандартной веб-аналитики. Все товарные знаки принадлежат их законным владельцам.
          </div>
        </div>
      </footer>

      {/* Cookie consent banner — Yandex Direct compliance */}
      {cookieConsent === null && (
        <div
          role="dialog"
          aria-label="Согласие на использование cookies"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-md rounded-xl shadow-lg p-4 z-50"
          style={{ background: NAVY, color: CREAM, border: `2px solid ${YELLOW}` }}
        >
          <p className="text-sm leading-relaxed mb-3">
            Мы используем cookies для работы сайта и ана��иза трафика. Продолжая использовать сайт,
            вы соглашаетесь с нашей{' '}
            <Link href="/privacy" className="font-bold hover:underline" style={{ color: YELLOW }}>
              политикой конфиденциальности
            </Link>
            .
          </p>
          <button
            onClick={acceptCookies}
            className="w-full px-4 py-2 rounded-lg text-sm font-bold transition-opacity hover:opacity-90"
            style={{ background: YELLOW, color: NAVY }}
          >
            Принять
          </button>
        </div>
      )}

      {/* Local marquee keyframes — scoped to this landing */}
      <style jsx>{`
        @keyframes marquee {
          from {
            transform: translateX(0);
          }
          to {
            transform: translateX(-50%);
          }
        }
      `}</style>
    </div>
  )
}
