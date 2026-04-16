'use client'

import { useEffect, useState, useRef } from 'react'
import { Users } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

const PROMO_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

function generatePromoCode(length = 12): string {
  let code = ''
  for (let i = 0; i < length; i++) {
    code += PROMO_CHARS[Math.floor(Math.random() * PROMO_CHARS.length)]
  }
  return code
}

const NAMES = [
  'Алексей К.', 'Данил М.', 'Иван П.', 'Артём С.', 'Никита В.',
  'Максим Р.', 'Кирилл Д.', 'Егор Т.', 'Влад Н.', 'Антон Ж.',
  'Саша Б.', 'Дима О.', 'Паша Г.', 'Рома Ш.', 'Тимур А.',
  'Игорь Л.', 'Коля Ф.', 'Слава У.', 'Женя Х.', 'Лёша Ц.',
]

const CITIES = [
  'Москва', 'Казань', 'СПб', 'Екатеринбург', 'Новосибирск',
  'Краснодар', 'Уфа', 'Самара', 'Ростов', 'Нижний Новгород',
]

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

interface FeedItem {
  id: number
  name: string
  city: string
  ago: string
}

function generateInitialFeed(): FeedItem[] {
  return Array.from({ length: 4 }, (_, i) => ({
    id: i,
    name: randomItem(NAMES),
    city: randomItem(CITIES),
    ago: `${randomBetween(1, 15)} мин назад`,
  }))
}

export default function LandingKnifeDirect() {
  useAnalytics('knife111')
  const [feed, setFeed] = useState<FeedItem[]>([])
  const [counter, setCounter] = useState(80)
  const [newItem, setNewItem] = useState<number | null>(null)
  const [promoCode, setPromoCode] = useState<string>('')
  const idRef = useRef(100)
  const clickedRef = useRef(false)

  // Init random values only on client to avoid hydration mismatch
  useEffect(() => {
    setFeed(generateInitialFeed())
    setCounter(randomBetween(74, 89))

    // Persist per-visitor promo — same visitor sees the same code on reload
    let stored: string | null = null
    try {
      stored = localStorage.getItem('knife111_promo')
    } catch {}
    if (stored && /^[A-Z0-9]{12}$/.test(stored)) {
      setPromoCode(stored)
    } else {
      const fresh = generatePromoCode(12)
      setPromoCode(fresh)
      try {
        localStorage.setItem('knife111_promo', fresh)
      } catch {}
    }
  }, [])

  // Fire click event exactly once — regardless of how many times user taps.
  // The native <a> below handles navigation, so we don't need window.location.
  const handleRevealClick = () => {
    if (clickedRef.current) return
    clickedRef.current = true
    try {
      const payload = JSON.stringify({ event_type: 'click', landing_type: 'knife111' })
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        navigator.sendBeacon('/api/analytics', new Blob([payload], { type: 'application/json' }))
      } else {
        fetch('/api/analytics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: payload,
          keepalive: true,
        }).catch(() => {})
      }
    } catch {}
  }

  // Live feed — add new item every 5-10 sec
  useEffect(() => {
    const schedule = () => {
      const delay = randomBetween(5000, 10000)
      return setTimeout(() => {
        const id = idRef.current++
        const item: FeedItem = {
          id,
          name: randomItem(NAMES),
          city: randomItem(CITIES),
          ago: 'только что',
        }
        setFeed(prev => [item, ...prev.slice(0, 3)])
        setNewItem(id)
        setCounter(prev => Math.max(prev - 1, 40))
        setTimeout(() => setNewItem(null), 700)
        timer = schedule()
      }, delay)
    }
    let timer = schedule()
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen bg-[#090c18] text-white overflow-x-hidden">

      {/* Sticky top bar */}
      <div className="sticky top-0 z-50 bg-[#090c18]/90 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center justify-between px-4 h-12 max-w-lg mx-auto">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-xs font-black">S2</div>
            <span className="text-sm font-bold tracking-tight">Standoff 2</span>
          </div>
          <div className="flex items-center gap-1.5 bg-red-500/15 border border-red-500/30 rounded-full px-2.5 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
            <span className="text-red-400 text-xs font-semibold">Осталось {counter}</span>
          </div>
        </div>
      </div>

      {/* Hero */}
      <div className="max-w-lg mx-auto px-4 pt-8 pb-4 text-center">

        {/* Knife icon */}
        <div className="knife-float inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-600/10 border border-orange-500/20 mb-6 text-4xl">
          🔪
        </div>

        <h1 className="text-[2rem] font-black leading-tight mb-3 tracking-tight">
          <span className="shimmer-text">Butterfly &quot;Gambit&quot;</span>
          <br />
          <span className="text-white">в Standoff 2</span>
        </h1>

        <p className="text-slate-400 text-sm leading-relaxed mb-8 max-w-xs mx-auto">
          Получи промокод на легендарный нож. Коды заканчиваются — успей забрать свой.
        </p>

        {/* ═══ Promo code card ═══ */}
        <div className="relative">
          {/* Glow */}
          <div className="absolute -inset-0.5 bg-gradient-to-r from-orange-500 via-yellow-400 to-red-600 rounded-3xl blur-md opacity-70 animate-pulse" aria-hidden />
          <div className="relative rounded-3xl p-5 bg-gradient-to-br from-[#1a1326] via-[#0f1220] to-[#1a0f1a] border border-orange-500/40">

            {/* Label */}
            <div className="flex items-center justify-center gap-2 mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] bg-gradient-to-r from-orange-400 to-yellow-300 bg-clip-text text-transparent">
                Ваш личный промокод
              </p>
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
            </div>

            {/* Code */}
            <div
              className="relative rounded-2xl py-4 px-2 mb-4 text-center overflow-hidden"
              style={{ background: 'linear-gradient(135deg, #0a0612 0%, #1a0f0a 100%)', border: '1px dashed rgba(251,146,60,0.35)' }}
            >
              <p
                className="font-mono font-black tracking-[0.15em] text-white break-all inline-flex items-center justify-center flex-wrap gap-x-0"
                style={{
                  fontSize: 'clamp(18px, 6.5vw, 28px)',
                  textShadow: '0 0 20px rgba(251,146,60,0.55), 0 0 40px rgba(251,146,60,0.25)',
                }}
              >
                <span className="select-all">
                  {promoCode ? promoCode.slice(0, -3) : '•••••••••'}
                </span>
                {/* Spoiler — last 3 chars, can't be revealed */}
                <span
                  aria-label="Скрытая часть промокода"
                  title="Скопируйте промокод, чтобы увидеть полный"
                  className="relative inline-block ml-0.5 px-1 rounded-md cursor-not-allowed select-none"
                  style={{
                    background: 'linear-gradient(90deg, rgba(251,146,60,0.35), rgba(220,38,38,0.35))',
                    color: 'transparent',
                    textShadow: 'none',
                    filter: 'blur(6px)',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                    pointerEvents: 'none',
                  }}
                  onCopy={(e) => e.preventDefault()}
                  onCut={(e) => e.preventDefault()}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  {promoCode ? promoCode.slice(-3) : '•••'}
                </span>
              </p>
              {promoCode && (
                <p className="text-[10px] text-orange-300/70 mt-2 tracking-wider uppercase">
                  Последние символы скрыты — нажми «Посмотреть»
                </p>
              )}
            </div>

            {/* Reveal button — native <a> guarantees one navigation, click dedup via ref */}
            <a
              href="/sub"
              onClick={handleRevealClick}
              aria-label="Посмотреть промокод"
              aria-disabled={!promoCode}
              tabIndex={promoCode ? 0 : -1}
              className="btn-glow w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-white font-bold text-base active:scale-95 transition-all select-none"
              style={{
                background: 'linear-gradient(90deg, #f97316, #dc2626)',
                pointerEvents: promoCode ? 'auto' : 'none',
                opacity: promoCode ? 1 : 0.5,
              }}
            >
              ПОСМОТРЕТЬ ПРОМОКОД 👀
            </a>

            <p className="text-center text-slate-500 text-xs mt-3">
              Активируй код в игре Standoff 2
            </p>
          </div>
        </div>
      </div>

      {/* Social counter */}
      <div className="max-w-lg mx-auto px-4 py-4">
        <div className="flex items-center justify-center gap-2 bg-white/5 rounded-xl py-3 px-4">
          <Users className="w-4 h-4 text-orange-400" />
          <span className="text-sm text-slate-300">
            <span className="text-white font-bold">1 243</span> человека получили сегодня
          </span>
        </div>
      </div>

      {/* Live feed */}
      <div className="max-w-lg mx-auto px-4 pb-8">
        <p className="text-xs text-slate-500 uppercase tracking-widest mb-3 text-center font-semibold">
          Получают прямо сейчас
        </p>

        <div className="space-y-2">
          {feed.map((item) => (
            <div
              key={item.id}
              className={`flex items-center gap-3 bg-[#111525] border border-white/5 rounded-xl px-4 py-3 ${newItem === item.id ? 'feed-new border-orange-500/30' : ''}`}
            >
              {/* Avatar */}
              <div className="w-9 h-9 flex-shrink-0 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-xs font-bold">
                {item.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{item.name}</p>
                <p className="text-xs text-slate-500">{item.city}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs text-green-400 font-medium">+промокод</p>
                <p className="text-xs text-slate-600">{item.ago}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Steps */}
      <div className="max-w-lg mx-auto px-4 pb-8">
        <p className="text-xs text-slate-500 uppercase tracking-widest mb-4 text-center font-semibold">
          Как это работает
        </p>
        <div className="space-y-3">
          {[
            { n: '1', text: 'Скопируй свой промокод выше' },
            { n: '2', text: 'Открой Standoff 2 на телефоне' },
            { n: '3', text: 'Введи код в настройках и получи нож' },
          ].map((s) => (
            <div key={s.n} className="flex items-center gap-4 bg-[#111525] rounded-xl px-4 py-3 border border-white/5">
              <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center text-sm font-black">
                {s.n}
              </div>
              <p className="text-sm text-slate-200 font-medium">{s.text}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-lg mx-auto px-4 pb-10">
        <p className="text-center text-slate-600 text-xs">
          © 2024 · Не является официальным ресурсом Axlebolt
        </p>
      </div>
    </div>
  )
}
