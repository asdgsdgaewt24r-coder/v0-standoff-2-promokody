'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAnalytics } from '@/hooks/use-analytics'

// Brawl Stars style star icon
function StarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  )
}

function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" />
    </svg>
  )
}

function GiftIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M20 6h-2.18c.07-.38.18-.76.18-1a2.996 2.996 0 0 0-5.82-1H12c-.18-.6-.44-1.16-.82-1.63C10.68 1.5 9.87 1 9 1 7.34 1 6 2.34 6 4c0 .24.11.61.18 1H4c-1.11 0-2 .89-2 2v2c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zM9 3c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm6 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM4 19c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-9H4v9zm8-7h2v6h-2v-6zm-4 0h2v6H8v-6z" />
    </svg>
  )
}

function ZapIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  )
}

// Animated floating particle
function Particle({ x, y, size, color, delay }: { x: number; y: number; size: number; color: string; delay: number }) {
  return (
    <div
      className="absolute rounded-full pointer-events-none"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        width: size,
        height: size,
        background: color,
        opacity: 0.15,
        animation: `float ${3 + delay}s ease-in-out infinite`,
        animationDelay: `${delay}s`,
        filter: 'blur(1px)',
      }}
    />
  )
}

const PARTICLES = [
  { x: 10, y: 20, size: 6, color: '#FFD700', delay: 0 },
  { x: 85, y: 15, size: 4, color: '#A855F7', delay: 0.5 },
  { x: 20, y: 70, size: 8, color: '#3B82F6', delay: 1 },
  { x: 75, y: 60, size: 5, color: '#FFD700', delay: 1.5 },
  { x: 50, y: 10, size: 3, color: '#F43F5E', delay: 2 },
  { x: 5, y: 50, size: 6, color: '#A855F7', delay: 0.8 },
  { x: 92, y: 40, size: 4, color: '#22C55E', delay: 2.2 },
  { x: 40, y: 85, size: 5, color: '#FFD700', delay: 1.2 },
  { x: 65, y: 80, size: 3, color: '#3B82F6', delay: 0.3 },
  { x: 30, y: 40, size: 4, color: '#F43F5E', delay: 1.8 },
]

const FEATURES = [
  {
    icon: StarIcon,
    color: '#FFD700',
    title: 'Эксклюзивный скин',
    desc: 'Легендарный скин Brawl Pass Plus для твоего любимого бравлера',
  },
  {
    icon: ZapIcon,
    color: '#A855F7',
    title: '30 уровней наград',
    desc: 'Монеты, гемы, гаджеты и эксклюзивные эмодзи за каждый уровень',
  },
  {
    icon: GiftIcon,
    color: '#3B82F6',
    title: '+25% к наградам',
    desc: 'Бонус к опыту и монетам на весь сезон — прокачивайся быстрее',
  },
  {
    icon: ShieldIcon,
    color: '#22C55E',
    title: 'Мгновенная активация',
    desc: 'Brawl Pass Plus активируется сразу после выполнения всех шагов',
  },
]

const REVIEWS = [
  { name: 'Artem_BS', stars: 5, text: 'Получил Brawl Pass за 5 минут, всё честно! Скин улётный' },
  { name: 'KseniaBrawl', stars: 5, text: 'Задания простые, прошла за 3 минуты. Рекомендую всем!' },
  { name: 'ProGamer777', stars: 5, text: 'Уже 3-й раз беру отсюда Brawl Pass. Работает стабильно' },
  { name: 'MegaStar_42', stars: 4, text: 'Сначала не верила, но всё пришло. Теперь советую друзьям' },
]

export default function BrawlPassPage() {
  const router = useRouter()
  const { trackClick } = useAnalytics('brawl-pass')
  const [mounted, setMounted] = useState(false)
  const [ctaPressed, setCtaPressed] = useState(false)
  const [count, setCount] = useState(Math.floor(Math.random() * 28) + 12)
  const [countFlash, setCountFlash] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setMounted(true)
    // Decrement available count slowly
    intervalRef.current = setInterval(() => {
      if (Math.random() > 0.6) {
        setCount(prev => {
          if (prev <= 4) return prev
          setCountFlash(true)
          setTimeout(() => setCountFlash(false), 500)
          return prev - 1
        })
      }
    }, 7000)
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const handleCta = () => {
    setCtaPressed(true)
    trackClick()
    setTimeout(() => router.push('/brawl'), 200)
  }

  return (
    <div
      className="min-h-screen relative overflow-hidden font-sans"
      style={{ background: '#0d0a1a' }}
    >
      {/* ── Background layers ── */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Deep purple radial glow */}
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(168,85,247,0.18) 0%, transparent 70%)',
          }}
        />
        {/* Bottom gold accent */}
        <div
          className="absolute bottom-0 left-0 right-0 h-64"
          style={{
            background: 'radial-gradient(ellipse 60% 100% at 50% 100%, rgba(255,215,0,0.08) 0%, transparent 70%)',
          }}
        />
        {/* Grid lines */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(168,85,247,0.5) 1px, transparent 1px),
              linear-gradient(90deg, rgba(168,85,247,0.5) 1px, transparent 1px)
            `,
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      {/* Floating particles */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {mounted && PARTICLES.map((p, i) => <Particle key={i} {...p} />)}
      </div>

      {/* ── Content ── */}
      <div className="relative z-10 flex flex-col items-center min-h-screen">

        {/* Top badge */}
        <div className="pt-10 pb-0 px-4 flex justify-center">
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold"
            style={{ background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.35)', color: '#C084FC' }}
          >
            <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
            Официальная акция Brawl Stars
          </div>
        </div>

        {/* Hero section */}
        <section ref={heroRef} className="w-full max-w-md px-5 pt-8 pb-6 flex flex-col items-center text-center">

          {/* Main badge icon */}
          <div className="relative mb-6">
            {/* Outer glow ring */}
            <div
              className="absolute inset-0 rounded-3xl animate-pulse"
              style={{
                background: 'radial-gradient(circle, rgba(255,215,0,0.3) 0%, transparent 70%)',
                transform: 'scale(1.5)',
              }}
            />
            <div
              className="relative w-28 h-28 rounded-3xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, #FFD700 0%, #FF8C00 50%, #A855F7 100%)',
                boxShadow: '0 0 60px rgba(255,215,0,0.4), 0 0 120px rgba(168,85,247,0.2)',
              }}
            >
              {/* BP+ text */}
              <div className="flex flex-col items-center">
                <span className="text-white font-black text-2xl leading-none tracking-tighter">BP</span>
                <span className="text-white font-black text-sm leading-none" style={{ color: 'rgba(255,255,255,0.85)' }}>PLUS</span>
              </div>
              {/* Stars decorations */}
              <StarIcon className="absolute -top-2 -right-2 w-5 h-5 text-yellow-300" />
              <StarIcon className="absolute -bottom-1 -left-2 w-4 h-4 text-yellow-400 opacity-80" />
            </div>
          </div>

          {/* Availability counter */}
          <div
            className="flex items-center gap-2 px-4 py-2 rounded-full mb-6 text-sm"
            style={{ background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.25)' }}
          >
            <div className="relative">
              <div className="w-2 h-2 rounded-full bg-red-400" />
              <div className="absolute inset-0 w-2 h-2 rounded-full bg-red-400 animate-ping opacity-60" />
            </div>
            <span className="text-white/70">Осталось мест:</span>
            <span
              className="font-black tabular-nums transition-colors duration-300"
              style={{ color: countFlash ? '#FFD700' : '#F87171' }}
            >
              {count}
            </span>
          </div>

          {/* Headline */}
          <h1
            className="text-4xl font-black leading-tight text-balance mb-3"
            style={{
              color: '#fff',
              textShadow: '0 0 40px rgba(255,215,0,0.3)',
            }}
          >
            Получи{' '}
            <span style={{ color: '#FFD700' }}>Brawl Pass Plus</span>
            {' '}бесплатно
          </h1>

          <p className="text-white/60 text-base leading-relaxed mb-8 text-balance">
            Выполни простые задания и получи Brawl Pass Plus для Brawl Stars — эксклюзивные скины, 30 уровней наград и бонус +25% к монетам на весь сезон.
          </p>

          {/* Main CTA */}
          <button
            onClick={handleCta}
            className="w-full py-5 rounded-2xl font-black text-xl text-center relative overflow-hidden active:scale-[0.97] transition-all duration-200 mb-3"
            style={{
              background: ctaPressed
                ? 'linear-gradient(135deg, #e6c200, #cc7a00)'
                : 'linear-gradient(135deg, #FFD700 0%, #FF8C00 100%)',
              color: '#1a0f00',
              boxShadow: '0 8px 32px rgba(255,215,0,0.5), 0 0 0 1px rgba(255,215,0,0.3)',
              transition: 'all 0.2s ease',
            }}
          >
            {/* Shimmer effect */}
            {!ctaPressed && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.25) 50%, transparent 60%)',
                  animation: 'shimmer 2.5s infinite',
                }}
              />
            )}
            <span className="relative z-10">
              {ctaPressed ? 'Загружаем задания...' : 'Получить Brawl Pass Plus'}
            </span>
          </button>

          <p className="text-white/30 text-xs">Бесплатно · Без регистрации · Занимает 3-5 минут</p>
        </section>

        {/* ── Features ── */}
        <section className="w-full max-w-md px-5 pb-8">
          <p className="text-center text-white/40 text-xs uppercase tracking-widest font-semibold mb-5">Что входит в Brawl Pass Plus</p>
          <div className="grid grid-cols-2 gap-3">
            {FEATURES.map((f, i) => (
              <div
                key={i}
                className="rounded-2xl p-4 flex flex-col gap-2"
                style={{
                  background: `rgba(${f.color === '#FFD700' ? '255,215,0' : f.color === '#A855F7' ? '168,85,247' : f.color === '#3B82F6' ? '59,130,246' : '34,197,94'},0.07)`,
                  border: `1px solid ${f.color}22`,
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${f.color}20` }}
                >
                  <f.icon className="w-5 h-5" style={{ color: f.color } as React.CSSProperties} />
                </div>
                <p className="font-bold text-white text-sm leading-snug">{f.title}</p>
                <p className="text-white/45 text-xs leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── How it works ── */}
        <section className="w-full max-w-md px-5 pb-8">
          <p className="text-center text-white/40 text-xs uppercase tracking-widest font-semibold mb-5">Как получить</p>
          <div className="space-y-3">
            {[
              { step: '1', text: 'Нажми кнопку «Получить Brawl Pass Plus» ниже', color: '#FFD700' },
              { step: '2', text: 'Выполни простые задания — займёт 3-5 минут', color: '#A855F7' },
              { step: '3', text: 'Получи Brawl Pass Plus на свой аккаунт', color: '#22C55E' },
            ].map((item) => (
              <div
                key={item.step}
                className="flex items-center gap-4 rounded-2xl px-4 py-4"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0"
                  style={{ background: `${item.color}25`, color: item.color, border: `1px solid ${item.color}40` }}
                >
                  {item.step}
                </div>
                <p className="text-white/70 text-sm leading-snug">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Reviews ── */}
        <section className="w-full max-w-md px-5 pb-8">
          <p className="text-center text-white/40 text-xs uppercase tracking-widest font-semibold mb-5">Что говорят игроки</p>
          <div className="space-y-3">
            {REVIEWS.map((r, i) => (
              <div
                key={i}
                className="rounded-2xl p-4"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-black text-white flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, #A855F7, #7C3AED)' }}
                  >
                    {r.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm">{r.name}</p>
                    <div className="flex gap-0.5 mt-0.5">
                      {Array.from({ length: 5 }).map((_, si) => (
                        <StarIcon key={si} className={`w-3 h-3 ${si < r.stars ? 'text-yellow-400' : 'text-white/20'}`} />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-white/60 text-sm leading-relaxed">{r.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Bottom CTA ── */}
        <section className="w-full max-w-md px-5 pb-12">
          <div
            className="rounded-3xl p-6 text-center"
            style={{
              background: 'linear-gradient(135deg, rgba(255,215,0,0.08) 0%, rgba(168,85,247,0.08) 100%)',
              border: '1px solid rgba(255,215,0,0.15)',
            }}
          >
            <div className="flex justify-center mb-4">
              {[...Array(5)].map((_, i) => (
                <StarIcon key={i} className="w-5 h-5 text-yellow-400" />
              ))}
            </div>
            <h2 className="text-xl font-black text-white mb-2 text-balance">Готов получить Brawl Pass?</h2>
            <p className="text-white/50 text-sm mb-5 text-balance">Осталось всего {count} мест. Не упусти свой шанс!</p>
            <button
              onClick={handleCta}
              className="w-full py-5 rounded-2xl font-black text-xl active:scale-[0.97] transition-all duration-200 relative overflow-hidden"
              style={{
                background: ctaPressed
                  ? 'linear-gradient(135deg, #e6c200, #cc7a00)'
                  : 'linear-gradient(135deg, #FFD700 0%, #FF8C00 100%)',
                color: '#1a0f00',
                boxShadow: '0 8px 32px rgba(255,215,0,0.4)',
              }}
            >
              {!ctaPressed && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.2) 50%, transparent 60%)',
                    animation: 'shimmer 2.5s infinite',
                  }}
                />
              )}
              <span className="relative z-10">
                {ctaPressed ? 'Загружаем задания...' : 'Получить'}
              </span>
            </button>
            <p className="text-white/25 text-xs mt-3">Нажимая кнопку, ты принимаешь условия акции</p>
          </div>
        </section>

      </div>

      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          33% { transform: translateY(-12px) rotate(5deg); }
          66% { transform: translateY(-6px) rotate(-3deg); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        @keyframes ping {
          0% { transform: scale(1); opacity: 0.6; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        .animate-ping { animation: ping 1.6s ease-out infinite; }
        .animate-pulse { animation: pulse 2s ease-in-out infinite; }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  )
}
