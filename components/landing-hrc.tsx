'use client'

import { useEffect, useState, useMemo } from 'react'
import Link from 'next/link'
import { ChevronRight, Zap, Crosshair, Medal, UsersRound } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

// GamePortal — информационный веб-ресурс для мобильных шутеров.
// Адаптивный макет, минималистичная палитра, уникальная структура.

interface PortalConfig {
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

const DEFAULT_CONFIG: PortalConfig = {
  badge_text: 'Мобильный шутер · Гайды',
  title_line_1: 'GamePortal',
  title_line_2: 'Стань лучшим игроком',
  subtitle: 'Открытый ресурс с актуальными материалами: тактики, разборы, советы от опытных игроков. Присоединяйся к сообществу.',
  cta_text: 'Перейти в канал',
  cta_url: 'https://t.me/global_news_so2',
  cta_note: 'Открытый доступ',
  stat_1_value: '50K+',
  stat_1_label: 'Читателей',
  stat_2_value: '1200',
  stat_2_label: 'Публикаций',
  stat_3_value: 'ТОП',
  stat_3_label: 'Рейтинг',
  stat_4_value: '24ч',
  stat_4_label: 'Поддержка',
  feature_1_title: 'Тактические разборы',
  feature_1_desc: 'Детальный анализ позиций, точек и стратегий на популярных локациях.',
  feature_2_title: 'Обучающие материалы',
  feature_2_desc: 'Пошаговые инструкции для игроков любого уровня подготовки.',
  feature_3_title: 'Соревновательный контент',
  feature_3_desc: 'Анонсы мероприятий, турнирные сетки и результаты матчей.',
  feature_4_title: 'Поиск команды',
  feature_4_desc: 'Раздел для поиска напарников и формирования составов.',
  bottom_title: 'Присоединяйся',
  bottom_subtitle: 'Получай актуальную информацию первым',
  bottom_cta_text: 'Открыть ресурс',
  bottom_cta_url: 'https://t.me/global_news_so2',
}

// Цветовая схема — 4 тона
const CLR_BG = '#f8fafc'
const CLR_PRIMARY = '#1e293b'
const CLR_ACCENT = '#3b82f6'
const CLR_HIGHLIGHT = '#fbbf24'
const CLR_MUTED = '#64748b'

const SECTION_ICONS = [Crosshair, Zap, Medal, UsersRound] as const

export default function LandingHrc() {
  const [cfg, setCfg] = useState<PortalConfig>(DEFAULT_CONFIG)
  const { trackClick } = useAnalytics('hrc')
  
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [showCookieBanner, setShowCookieBanner] = useState(false)

  // Уникальный ID сессии для рандомизации
  const sessionId = useMemo(() => Math.random().toString(36).slice(2, 8), [])

  useEffect(() => {
    let active = true
    const loadConfig = async () => {
      try {
        const response = await fetch('/api/hrc-settings', { cache: 'no-store' })
        if (!response.ok) return
        const payload = await response.json()
        if (!active || !payload || typeof payload !== 'object') return
        if (payload.title_line_1) {
          setCfg(prev => ({ ...prev, ...payload }))
        }
      } catch {
        // используем дефолтные значения
      }
    }
    loadConfig()
    return () => { active = false }
  }, [])

  useEffect(() => {
    try {
      const cookieStatus = localStorage.getItem('gp_cookies')
      setShowCookieBanner(cookieStatus !== 'accepted')
    } catch {
      setShowCookieBanner(true)
    }
  }, [])

  const handleCookieAccept = () => {
    try { localStorage.setItem('gp_cookies', 'accepted') } catch {}
    setShowCookieBanner(false)
  }

  const handleCtaClick = (e: React.MouseEvent) => {
    if (!termsAccepted) {
      e.preventDefault()
      alert('Необходимо принять условия использования')
      return
    }
    trackClick()
  }

  const contentBlocks = [
    { heading: cfg.feature_1_title, text: cfg.feature_1_desc },
    { heading: cfg.feature_2_title, text: cfg.feature_2_desc },
    { heading: cfg.feature_3_title, text: cfg.feature_3_desc },
    { heading: cfg.feature_4_title, text: cfg.feature_4_desc },
  ]

  const metrics = [
    { num: cfg.stat_1_value, txt: cfg.stat_1_label },
    { num: cfg.stat_2_value, txt: cfg.stat_2_label },
    { num: cfg.stat_3_value, txt: cfg.stat_3_label },
    { num: cfg.stat_4_value, txt: cfg.stat_4_label },
  ]

  return (
    <main
      data-sid={sessionId}
      className="antialiased"
      style={{ backgroundColor: CLR_BG, color: CLR_PRIMARY }}
    >
      {/* Информационная строка */}
      <aside
        className="text-center text-[11px] tracking-wide py-1.5"
        style={{ backgroundColor: CLR_PRIMARY, color: CLR_BG }}
      >
        Независимый информационный портал · Контент в открытом доступе · 0+
      </aside>

      {/* Навигация */}
      <nav
        className="sticky top-0 z-40 backdrop-blur-sm border-b"
        style={{ backgroundColor: `${CLR_BG}ee`, borderColor: '#e2e8f0' }}
      >
        <div className="max-w-5xl mx-auto h-14 px-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="w-9 h-9 rounded-lg flex items-center justify-center text-xs font-black"
              style={{ backgroundColor: CLR_ACCENT, color: '#fff' }}
            >
              GP
            </span>
            <span className="font-bold text-sm tracking-tight">GamePortal</span>
          </div>
          <div className="flex items-center gap-1">
            <Link href="/about" className="text-xs font-medium px-3 py-1.5 rounded-md transition-colors hover:bg-slate-100" style={{ color: CLR_MUTED }}>О нас</Link>
            <Link href="/faq" className="text-xs font-medium px-3 py-1.5 rounded-md transition-colors hover:bg-slate-100" style={{ color: CLR_MUTED }}>FAQ</Link>
            <Link href="/contact" className="text-xs font-medium px-3 py-1.5 rounded-md transition-colors hover:bg-slate-100" style={{ color: CLR_MUTED }}>Контакты</Link>
          </div>
        </div>
      </nav>

      {/* Главный блок */}
      <article className="max-w-5xl mx-auto px-4 pt-12 pb-16 sm:pt-20 sm:pb-24">
        <header>
          <p
            className="inline-block text-[10px] font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full mb-6"
            style={{ backgroundColor: `${CLR_ACCENT}15`, color: CLR_ACCENT }}
          >
            {cfg.badge_text}
          </p>
          
          <h1 className="font-extrabold tracking-tight leading-none">
            <span
              className="block text-5xl sm:text-7xl lg:text-8xl"
              style={{ color: CLR_PRIMARY }}
            >
              {cfg.title_line_1}
            </span>
            <span
              className="block text-2xl sm:text-4xl lg:text-5xl mt-2 font-semibold"
              style={{ color: CLR_MUTED }}
            >
              {cfg.title_line_2}
            </span>
          </h1>
          
          <p
            className="mt-6 text-base sm:text-lg leading-relaxed max-w-2xl"
            style={{ color: CLR_MUTED }}
          >
            {cfg.subtitle}
          </p>
        </header>

        {/* Согласие */}
        <label className="mt-8 flex items-start gap-2.5 cursor-pointer max-w-xl">
          <input
            type="checkbox"
            checked={termsAccepted}
            onChange={e => setTermsAccepted(e.target.checked)}
            className="w-4 h-4 mt-0.5 rounded"
            style={{ accentColor: CLR_ACCENT }}
          />
          <span className="text-sm leading-relaxed" style={{ color: CLR_MUTED }}>
            Принимаю{' '}
            <Link href="/privacy" className="font-medium underline" style={{ color: CLR_ACCENT }}>
              политику конфиденциальности
            </Link>{' '}
            и{' '}
            <Link href="/terms" className="font-medium underline" style={{ color: CLR_ACCENT }}>
              пользовательское соглашение
            </Link>
          </span>
        </label>

        {/* Кнопка действия */}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link
            href={termsAccepted ? '/go' : '#'}
            onClick={handleCtaClick}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold transition-all"
            style={{
              backgroundColor: termsAccepted ? CLR_ACCENT : '#cbd5e1',
              color: '#fff',
              cursor: termsAccepted ? 'pointer' : 'not-allowed',
            }}
          >
            {cfg.cta_text}
            <ChevronRight className="w-4 h-4" />
          </Link>
          <span className="text-xs" style={{ color: CLR_MUTED }}>
            {cfg.cta_note}
          </span>
        </div>
      </article>

      {/* Статистика */}
      <section
        className="border-y"
        style={{ backgroundColor: CLR_PRIMARY, borderColor: CLR_PRIMARY }}
      >
        <div className="max-w-5xl mx-auto px-4 py-10 sm:py-14">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {metrics.map((m, idx) => (
              <div key={idx}>
                <span
                  className="block text-3xl sm:text-4xl font-black"
                  style={{ color: CLR_HIGHLIGHT }}
                >
                  {m.num}
                </span>
                <span
                  className="block text-xs uppercase tracking-wider mt-1"
                  style={{ color: `${CLR_BG}99` }}
                >
                  {m.txt}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Разделы */}
      <section className="max-w-5xl mx-auto px-4 py-14 sm:py-20">
        <p
          className="text-[10px] font-semibold uppercase tracking-widest mb-3"
          style={{ color: CLR_ACCENT }}
        >
          Разделы портала
        </p>
        <h2
          className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-10"
          style={{ color: CLR_PRIMARY }}
        >
          Что вы найдёте
        </h2>
        
        <div className="grid sm:grid-cols-2 gap-5">
          {contentBlocks.map((block, idx) => {
            const IconComponent = SECTION_ICONS[idx] ?? Crosshair
            return (
              <div
                key={idx}
                className="p-5 sm:p-6 rounded-xl border transition-shadow hover:shadow-md"
                style={{ borderColor: '#e2e8f0', backgroundColor: '#fff' }}
              >
                <div className="flex items-center gap-3 mb-3">
                  <span
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${CLR_ACCENT}10` }}
                  >
                    <IconComponent className="w-5 h-5" style={{ color: CLR_ACCENT }} />
                  </span>
                  <h3 className="font-bold" style={{ color: CLR_PRIMARY }}>
                    {block.heading}
                  </h3>
                </div>
                <p className="text-sm leading-relaxed" style={{ color: CLR_MUTED }}>
                  {block.text}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Нижний блок */}
      <section
        className="border-t"
        style={{ backgroundColor: '#f1f5f9', borderColor: '#e2e8f0' }}
      >
        <div className="max-w-5xl mx-auto px-4 py-14 sm:py-20 text-center">
          <h2
            className="text-3xl sm:text-5xl font-extrabold tracking-tight mb-4"
            style={{ color: CLR_PRIMARY }}
          >
            {cfg.bottom_title}
          </h2>
          <p
            className="text-base max-w-md mx-auto mb-8"
            style={{ color: CLR_MUTED }}
          >
            {cfg.bottom_subtitle}
          </p>
          <Link
            href="/go"
            onClick={() => trackClick()}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg text-sm font-semibold transition-transform hover:scale-105"
            style={{ backgroundColor: CLR_ACCENT, color: '#fff' }}
          >
            {cfg.bottom_cta_text}
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Подвал */}
      <footer
        className="border-t py-8"
        style={{ borderColor: '#e2e8f0', backgroundColor: CLR_BG }}
      >
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid sm:grid-cols-3 gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="w-7 h-7 rounded flex items-center justify-center text-[9px] font-black"
                  style={{ backgroundColor: CLR_ACCENT, color: '#fff' }}
                >
                  GP
                </span>
                <span className="font-bold text-sm">GamePortal</span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: CLR_MUTED }}>
                Информационный ресурс для игрового сообщества. Не связан с разработчиками игр. 0+
              </p>
            </div>
            
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest mb-2" style={{ color: CLR_ACCENT }}>
                Документы
              </p>
              <ul className="space-y-1 text-sm">
                <li>
                  <Link href="/privacy" className="hover:underline" style={{ color: CLR_MUTED }}>
                    Конфиденциальность
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="hover:underline" style={{ color: CLR_MUTED }}>
                    Условия
                  </Link>
                </li>
              </ul>
            </div>
            
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest mb-2" style={{ color: CLR_ACCENT }}>
                Связь
              </p>
              <p className="text-sm" style={{ color: CLR_MUTED }}>
                info@gameportal.site
              </p>
            </div>
          </div>
          
          <div
            className="mt-6 pt-4 border-t text-[10px] flex flex-col sm:flex-row justify-between gap-2"
            style={{ borderColor: '#e2e8f0', color: CLR_MUTED }}
          >
            <span>© 2026 GamePortal</span>
            <span>Все права защищены</span>
          </div>
          
          <p className="mt-3 text-[10px]" style={{ color: CLR_MUTED }}>
            Ресурс носит информационный характер. Продажа товаров и услуг не осуществляется. Персональные данные не собираются.
          </p>
        </div>
      </footer>

      {/* Баннер cookies */}
      {showCookieBanner && (
        <div
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:max-w-sm rounded-xl shadow-xl p-4 z-50"
          style={{ backgroundColor: '#fff', border: '1px solid #e2e8f0' }}
        >
          <p className="text-sm mb-3" style={{ color: CLR_MUTED }}>
            Сайт использует cookies для корректной работы.{' '}
            <Link href="/privacy" className="underline" style={{ color: CLR_ACCENT }}>
              Подробнее
            </Link>
          </p>
          <button
            onClick={handleCookieAccept}
            className="w-full py-2 rounded-lg text-sm font-medium"
            style={{ backgroundColor: CLR_ACCENT, color: '#fff' }}
          >
            Принять
          </button>
        </div>
      )}
    </main>
  )
}
