'use client'

import { useEffect, useMemo, useState } from 'react'
import { Gift, TrendingUp, X, Trophy, Zap, ShieldCheck } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

// Pool of fake winner names + amounts. These are purely decorative social-proof
// content — numbers are randomized on every mount and then rotated every 2s.
// Keep amounts in the 30k–100k band as requested.
const WINNER_NAMES = [
  'Александр К.',
  'Дмитрий В.',
  'Михаил С.',
  'Игорь П.',
  'Роман Л.',
  'Анна М.',
  'Екатерина Р.',
  'Мария Н.',
  'Сергей Т.',
  'Виктор З.',
  'Павел О.',
  'Николай Ф.',
  'Артём Г.',
  'Константин Б.',
  'Юлия А.',
  'Ольга Д.',
  'Денис Ш.',
  'Максим Х.',
  'Владислав Ц.',
  'Елена Щ.',
]

const GAMES = ['Aviator', 'Lucky Jet', 'Speed&Cash', 'JetX', 'CoinFlip', 'Plinko', 'Mines']

type Winner = {
  name: string
  amount: number
  game: string
  id: number
}

function randomAmount() {
  // 30 000 – 100 000 ₽, rounded to nearest hundred to look organic
  const raw = 30_000 + Math.floor(Math.random() * 70_000)
  return Math.round(raw / 100) * 100
}

function fmt(n: number) {
  return n.toLocaleString('ru-RU')
}

function randomWinner(id: number): Winner {
  return {
    id,
    name: WINNER_NAMES[Math.floor(Math.random() * WINNER_NAMES.length)],
    amount: randomAmount(),
    game: GAMES[Math.floor(Math.random() * GAMES.length)],
  }
}

export default function LandingOnewin() {
  // Records a `visit` event on mount and exposes `trackClick` for CTAs.
  // Writes through /api/analytics → analytics table, with the `onewin`
  // landing_type so the admin dashboard can slice traffic correctly.
  const { trackClick } = useAnalytics('onewin')

  const [winners, setWinners] = useState<Winner[]>([])
  const [bonusOpen, setBonusOpen] = useState(true)
  // IMPORTANT: never seed initial state with Math.random() — the component
  // SSRs from /jtfyudyhdf1d and /, and Math.random() on the server produces
  // a different value than on the client, which triggers a React hydration
  // mismatch warning and forces a full re-render. Start with 0 and fill
  // in useEffect (client-only).
  const [onlineCount, setOnlineCount] = useState(0)

  // Initial fill of the ticker list (4 rows visible at once). On each tick
  // we push a fresh entry to the front and drop the last one — smooth slide.
  useEffect(() => {
    setOnlineCount(4_800 + Math.floor(Math.random() * 1_400))
    setWinners(Array.from({ length: 4 }, (_, i) => randomWinner(Date.now() + i)))
    let counter = 1
    const t = setInterval(() => {
      setWinners((prev) => [randomWinner(Date.now() + counter++), ...prev.slice(0, 3)])
    }, 2000)
    return () => clearInterval(t)
  }, [])

  // Memoised navigation items — purely decorative, they all anchor to #top.
  const nav = useMemo(
    () => ['Главная', 'Live', 'Линия', 'Казино', 'Слоты', 'Киберспорт'],
    []
  )

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top navigation bar — dark blue like the reference. Nav items are
          purely visual; the real CTA is the big button below. */}
      <header className="bg-[#0b1d3a] text-white">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold tracking-tight">
              1<span className="text-[#3d8bff]">win</span>
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-5 text-sm text-slate-300">
            {nav.map((item, i) => (
              <a
                key={item}
                href="#top"
                className={
                  i === 0
                    ? 'text-white font-medium border-b-2 border-[#3d8bff] pb-1'
                    : 'hover:text-white transition'
                }
              >
                {item}
              </a>
            ))}
          </nav>
          <a
            href="/reg"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3d8bff] hover:bg-[#2c7aee] text-white text-sm font-semibold transition"
          >
            Регистрация
          </a>
        </div>
      </header>

      {/* LIVE winners ticker — rotates every 2s. Sticky under the nav for
          immediate social proof. On mobile we collapse to a single row. */}
      <section
        className="bg-gradient-to-r from-[#0b1d3a] via-[#11305c] to-[#0b1d3a] text-white border-t border-white/10"
        aria-label="Последние выигрыши"
      >
        <div className="max-w-6xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3 mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#66d4ff]">
              <span className="w-2 h-2 rounded-full bg-[#3ddc84] animate-pulse" />
              Live выигрыши
            </span>
            {onlineCount > 0 && (
              <span className="text-xs text-slate-400">
                {fmt(onlineCount)} игроков онлайн
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {winners.map((w, idx) => (
              <div
                key={w.id}
                // `onewin-winner-in` is defined in globals.css so the
                // keyframe name survives the build (see styled-jsx
                // scoping caveat above).
                className={`flex items-center justify-between gap-3 bg-white/5 hover:bg-white/10 transition rounded-lg px-3 py-2 border border-white/10 ${
                  idx === 0 ? 'onewin-winner-in' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium truncate">{w.name}</div>
                  <div className="text-xs text-slate-400 truncate">{w.game}</div>
                </div>
                <div className="text-sm font-bold text-[#3ddc84] whitespace-nowrap">
                  +{fmt(w.amount)} ₽
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hero card with the primary CTA. White card on a soft slate bg —
          mirrors the reference screenshot layout. */}
      <section id="top" className="max-w-4xl mx-auto px-4 py-8 md:py-14">
        <div className="bg-white rounded-2xl shadow-[0_8px_40px_-12px_rgba(11,29,58,0.15)] border border-slate-200 px-6 py-10 md:px-12 md:py-14">
          <div className="flex flex-col items-center text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eaf1ff] text-[#1f56b8] text-xs font-semibold mb-5">
              <Zap className="w-3.5 h-3.5" />
              Акция действует сегодня
            </span>

            <h1 className="text-3xl md:text-5xl font-bold text-slate-900 leading-tight text-balance">
              1WIN — официальный сайт
            </h1>
            <p className="mt-3 text-sm md:text-base text-slate-500 max-w-lg text-pretty">
              Ставки на спорт, киберспорт и популярные онлайн-развлечения. Бонус за
              регистрацию и увеличенный первый депозит.
            </p>

            {/* Two big offers, side by side on desktop, stacked on mobile */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-3 w-full max-w-2xl">
              <OfferCard
                icon={<Gift className="w-6 h-6 text-[#3d8bff]" />}
                title="5000 ₽"
                subtitle="за регистрацию"
              />
              <OfferCard
                icon={<TrendingUp className="w-6 h-6 text-[#3d8bff]" />}
                title="+500%"
                subtitle="к первому депозиту"
              />
            </div>

            {/* Main CTA — routes to /reg which branches on bot-detection:
                real users are redirected to the tracker URL stored in
                site_settings.reg_redirect_url; bots see /gamelend1. */}
            <a
              href="/reg"
              onClick={() => trackClick()}
              className="mt-8 inline-flex items-center justify-center gap-2 px-10 md:px-14 py-4 rounded-full bg-[#3d8bff] hover:bg-[#2c7aee] text-white text-base md:text-lg font-bold tracking-wide shadow-[0_12px_30px_-8px_rgba(61,139,255,0.55)] hover:shadow-[0_16px_40px_-8px_rgba(61,139,255,0.7)] transition"
            >
              ПЕРЕЙТИ НА 1WIN
            </a>

            <div className="mt-5 flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Защищённое соединение
              </span>
              <span className="inline-flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5" />
                Лицензированный оператор
              </span>
            </div>
          </div>
        </div>

        {/* Short feature row — keeps the page from feeling empty without
            bloating it with marketing copy. */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <FeaturePill title="Моментальные выплаты" subtitle="От 1 минуты" />
          <FeaturePill title="Поддержка 24/7" subtitle="Чат и телефон" />
          <FeaturePill title="Все виды спорта" subtitle="Более 40 дисциплин" />
        </div>
      </section>

      {/* Footer — minimal legal line. Responsible-gaming notice required by
          Russian regulators on any gambling-related promo page. */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-6 text-xs text-slate-500 text-center leading-relaxed">
          Информация на сайте предназначена только для лиц старше 21 года.
          <br className="hidden sm:inline" />
          Азартные игры могут вызывать зависимость. Играйте ответственно.
        </div>
      </footer>

      {/* Floating bonus banner — the signature "+500% ЗАБРАТЬ" pill from the
          reference. Positioned fixed on the bottom, dismissible. Visually
          loud (blue gradient, white button) to drive click-through. */}
      {bonusOpen && (
        <div className="fixed bottom-0 inset-x-0 z-40 px-3 sm:px-6 pb-3 sm:pb-5 pointer-events-none">
          <div className="max-w-3xl mx-auto pointer-events-auto">
            <div className="relative rounded-2xl bg-gradient-to-r from-[#0b1d3a] via-[#14336a] to-[#1b4a94] text-white shadow-[0_18px_50px_-10px_rgba(11,29,58,0.55)] px-4 py-3 sm:px-6 sm:py-4 flex items-center gap-3 sm:gap-5">
              <div className="shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white/15 flex items-center justify-center">
                <Gift className="w-6 h-6 sm:w-7 sm:h-7 text-[#66d4ff]" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm sm:text-base leading-tight">
                  <span className="text-[#66d4ff] font-bold text-lg sm:text-xl">
                    5000 ₽
                  </span>{' '}
                  <span className="text-white/90">за простую регистрацию</span>
                </div>
                <div className="text-[11px] sm:text-xs text-white/60 mt-0.5">
                  Акция ограничена. Не упусти свой бонус.
                </div>
              </div>
              <a
                href="/reg"
                onClick={() => trackClick()}
                // `onewin-pulse-soft` is defined globally (globals.css)
                // to avoid styled-jsx renaming breaking the animation.
                className="shrink-0 inline-flex items-center justify-center px-4 sm:px-6 py-2 sm:py-2.5 rounded-full bg-white text-[#1b4a94] text-sm sm:text-base font-extrabold tracking-wide hover:bg-slate-100 active:scale-[0.98] transition shadow-md onewin-pulse-soft"
              >
                ЗАБРАТЬ
              </a>
              <button
                onClick={() => setBonusOpen(false)}
                aria-label="Закрыть"
                className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white text-slate-600 hover:text-slate-900 shadow-md flex items-center justify-center transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

// Small presentational cards kept in-file — they're only used here and
// splitting them into their own files would be overkill.
function OfferCard({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode
  title: string
  subtitle: string
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#f4f8ff] border border-[#dce8ff] text-left">
      <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center shrink-0 shadow-sm">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-xl font-extrabold text-slate-900 leading-tight">{title}</div>
        <div className="text-xs text-slate-500">{subtitle}</div>
      </div>
    </div>
  )
}

function FeaturePill({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-center sm:text-left">
      <div className="text-sm font-semibold text-slate-900">{title}</div>
      <div className="text-xs text-slate-500 mt-0.5">{subtitle}</div>
    </div>
  )
}
