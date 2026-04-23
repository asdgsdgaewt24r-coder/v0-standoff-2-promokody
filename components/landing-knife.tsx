'use client'

import { useEffect, useState, useRef } from 'react'
import { ArrowRight, Users } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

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

export default function LandingKnife() {
  const { trackClick } = useAnalytics('knife')
  const [feed, setFeed] = useState<FeedItem[]>([])
  const [counter, setCounter] = useState(80)
  const [newItem, setNewItem] = useState<number | null>(null)
  const idRef = useRef(100)

  // Init random values only on client to avoid hydration mismatch
  useEffect(() => {
    setFeed(generateInitialFeed())
    setCounter(randomBetween(74, 89))
  }, [])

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
      {/*
        Inline keyframes — Tailwind v4 can't resolve these from a global
        stylesheet without explicit @keyframes registrations, and the
        knife2 landing already uses the same pattern. Missing this block
        was tanking the knife landing visually: btn didn't pulse, title
        didn't shimmer, the knife icon didn't float, and new feed items
        popped in instantly instead of sliding. Keep the class names
        scoped with a non-numbered suffix so both landings can coexist.
      */}
      <style>{`
        @keyframes glow-pulse {
          0%, 100% { box-shadow: 0 0 24px rgba(249,115,22,0.5); }
          50% { box-shadow: 0 0 48px rgba(249,115,22,0.9), 0 0 80px rgba(249,115,22,0.2); }
        }
        @keyframes slide-in {
          0% { opacity: 0; transform: translateY(-12px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        .btn-glow { animation: glow-pulse 2s ease-in-out infinite; }
        .feed-new { animation: slide-in 0.5s ease-out; }
        .shimmer-text {
          background: linear-gradient(90deg, #f97316 0%, #fbbf24 40%, #f97316 60%, #ef4444 100%);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 3s linear infinite;
        }
        .knife-float { animation: float 3s ease-in-out infinite; }
      `}</style>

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
          <span className="shimmer-text">Butterfly "Gambit"</span>
          <br />
          <span className="text-white">в Standoff 2</span>
        </h1>

        <p className="text-slate-400 text-sm leading-relaxed mb-8 max-w-xs mx-auto">
          Получи промокод на легендарный нож. Коды заканчиваются — успей забрать свой.
        </p>

        <a
          href="/sub?from=knife"
          onClick={() => trackClick()}
          className="btn-glow flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl text-white font-bold text-base active:scale-95 transition-transform"
        >
          Получить промокод
          <ArrowRight className="w-5 h-5" />
        </a>

        <p className="text-slate-600 text-xs mt-3">
          Бесплатно · Занимает 1 минуту
        </p>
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
            { n: '1', text: 'Нажми "Получить промокод"' },
            { n: '2', text: 'Выполни несколько простых заданий' },
            { n: '3', text: 'Получи код и активируй в Standoff 2' },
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

      {/* Bottom CTA */}
      <div className="max-w-lg mx-auto px-4 pb-10">
        <a
          href="/sub?from=knife"
          onClick={() => trackClick()}
          className="btn-glow flex items-center justify-center gap-2 w-full py-4 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl text-white font-bold text-base active:scale-95 transition-transform"
        >
          Получить промокод сейчас
          <ArrowRight className="w-5 h-5" />
        </a>
        <p className="text-center text-slate-600 text-xs mt-3">
          © 2024 · Не является официальным ресурсом Axlebolt
        </p>
      </div>
    </div>
  )
}
