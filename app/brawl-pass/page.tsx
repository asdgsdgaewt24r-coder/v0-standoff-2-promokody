'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useAnalytics } from '@/hooks/use-analytics'
import Image from 'next/image'

// ─── SVG icons ────────────────────────────────────────────────────────────────

function GemIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none">
      <polygon points="20,2 38,14 38,26 20,38 2,26 2,14" fill="#00C8FF" stroke="#005580" strokeWidth="2"/>
      <polygon points="20,8 32,16 32,24 20,32 8,24 8,16" fill="#33D6FF" opacity="0.6"/>
      <polygon points="20,2 26,14 20,12 14,14" fill="#80ECFF" opacity="0.8"/>
    </svg>
  )
}

function StarIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z"/>
    </svg>
  )
}

function LightningIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <polygon points="13,2 3,14 12,14 11,22 21,10 12,10"/>
    </svg>
  )
}

function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V18H9v2h6v-2h-2v-2.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zm-2 3c0 1.65-1.35 3-3 3s-3-1.35-3-3V5h6v3zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z"/>
    </svg>
  )
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  )
}

function CrownIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5z"/>
    </svg>
  )
}

// ─── Floating sparkle ────────────────────────────────────────────────────────

function Sparkle({ x, y, delay, size }: { x: number; y: number; delay: number; size: number }) {
  return (
    <div
      className="absolute pointer-events-none select-none"
      style={{
        left: `${x}%`,
        top: `${y}%`,
        fontSize: size,
        animation: `sparkle-float ${2.5 + delay}s ease-in-out infinite`,
        animationDelay: `${delay}s`,
        opacity: 0,
        color: '#FFD700',
        textShadow: '0 0 8px #FFD700',
        zIndex: 1,
      }}
    >
      ✦
    </div>
  )
}

const SPARKLES = [
  { x: 5, y: 10, delay: 0, size: 14 },
  { x: 90, y: 8, delay: 0.7, size: 10 },
  { x: 15, y: 55, delay: 1.2, size: 8 },
  { x: 82, y: 45, delay: 0.3, size: 12 },
  { x: 50, y: 5, delay: 1.8, size: 10 },
  { x: 3, y: 75, delay: 2.1, size: 9 },
  { x: 93, y: 70, delay: 0.9, size: 11 },
  { x: 40, y: 90, delay: 1.5, size: 8 },
  { x: 70, y: 88, delay: 0.4, size: 10 },
  { x: 25, y: 30, delay: 2.4, size: 7 },
  { x: 75, y: 22, delay: 1.1, size: 9 },
  { x: 58, y: 78, delay: 0.6, size: 8 },
]

// ─── Reward card ─────────────────────────────────────────────────────────────

const REWARDS = [
  { icon: GemIcon, label: '500 гемов', color: '#00C8FF', bg: '#003344' },
  { icon: CrownIcon, label: 'Легендарный скин', color: '#FFD700', bg: '#332200' },
  { icon: TrophyIcon, label: '30 уровней наград', color: '#FF7A00', bg: '#331500' },
  { icon: LightningIcon, label: '+25% к монетам', color: '#A855F7', bg: '#1e0a33' },
]

// ─── Reviews ──────────────────────────────────────────────────────────────────

const REVIEWS = [
  { name: 'Artem_BS', avatar: 'A', stars: 5, text: 'Получил Brawl Pass за 5 минут, всё честно! Скин улётный', tag: 'Игрок с 2019' },
  { name: 'KseniaBrawl', avatar: 'K', stars: 5, text: 'Задания простые, прошла за 3 минуты. Советую всем кто хочет пасс!', tag: 'ТОП-500' },
  { name: 'ProGamer777', avatar: 'P', stars: 5, text: 'Уже 3-й раз беру отсюда Brawl Pass. Работает стабильно, без обмана', tag: '15000 трофеев' },
  { name: 'MegaStar_42', avatar: 'M', stars: 4, text: 'Сначала не верила, но всё пришло. Теперь советую всем друзьям по клубу', tag: 'Лидер клуба' },
]

// ─── Main component ───────────────────────────────────────────────────────────

export default function BrawlPassPage() {
  const router = useRouter()
  const { trackClick } = useAnalytics('brawl-pass')
  const [mounted, setMounted] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [count, setCount] = useState(0)
  const [flash, setFlash] = useState(false)
  const [pulseBtn, setPulseBtn] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    setMounted(true)
    setCount(Math.floor(Math.random() * 20) + 8)

    // Button pulse every 4s to draw attention
    const btnInterval = setInterval(() => setPulseBtn(p => !p), 4000)

    // Slowly decrease count
    intervalRef.current = setInterval(() => {
      if (Math.random() > 0.55) {
        setCount(prev => {
          if (prev <= 3) return prev
          setFlash(true)
          setTimeout(() => setFlash(false), 600)
          return prev - 1
        })
      }
    }, 9000)

    return () => {
      clearInterval(btnInterval)
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [])

  const handleCta = () => {
    if (pressed) return
    setPressed(true)
    trackClick()
    setTimeout(() => router.push('/brawl'), 220)
  }

  return (
    <div
      className="min-h-screen w-full overflow-x-hidden font-sans"
      style={{ background: '#0e0b1e' }}
    >
      {/* ── Fixed background ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
        {/* Top purple glow */}
        <div style={{
          position: 'absolute', top: '-10%', left: '50%', transform: 'translateX(-50%)',
          width: '140%', height: '60%',
          background: 'radial-gradient(ellipse at center top, rgba(120,60,220,0.25) 0%, transparent 65%)',
        }}/>
        {/* Center gold shimmer */}
        <div style={{
          position: 'absolute', top: '30%', left: '50%', transform: 'translateX(-50%)',
          width: '100%', height: '40%',
          background: 'radial-gradient(ellipse at center, rgba(255,180,0,0.06) 0%, transparent 60%)',
        }}/>
        {/* Bottom blue */}
        <div style={{
          position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
          width: '120%', height: '35%',
          background: 'radial-gradient(ellipse at center bottom, rgba(0,100,200,0.12) 0%, transparent 60%)',
        }}/>
        {/* Diagonal stripes subtle */}
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.025,
          backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,215,0,0.5) 0px, rgba(255,215,0,0.5) 1px, transparent 1px, transparent 40px)',
        }}/>
      </div>

      {/* ── Sparkles ── */}
      {mounted && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 1 }}>
          {SPARKLES.map((s, i) => <Sparkle key={i} {...s} />)}
        </div>
      )}

      {/* ── Page content ── */}
      <div className="relative flex flex-col items-center w-full" style={{ zIndex: 2 }}>

        {/* ══ HERO ══════════════════════════════════════════════════════════════ */}
        <section className="w-full max-w-md px-4 pt-10 pb-6 flex flex-col items-center text-center">

          {/* Official badge */}
          <div
            className="flex items-center gap-2 px-4 py-1.5 rounded-full mb-6 text-xs font-bold uppercase tracking-widest"
            style={{
              background: 'rgba(168,85,247,0.12)',
              border: '1.5px solid rgba(168,85,247,0.4)',
              color: '#C084FC',
            }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
            Официальная акция Brawl Stars
          </div>

          {/* Badge image */}
          <div className="relative mb-5">
            <div style={{
              position: 'absolute', inset: '-20px',
              background: 'radial-gradient(circle, rgba(255,200,0,0.35) 0%, transparent 65%)',
              animation: 'glow-pulse 2.5s ease-in-out infinite',
            }}/>
            <Image
              src="/brawl-pass-badge.jpg"
              alt="Brawl Pass Plus"
              width={120}
              height={120}
              className="relative rounded-2xl"
              style={{ boxShadow: '0 0 40px rgba(255,200,0,0.5), 0 4px 20px rgba(0,0,0,0.6)' }}
            />
            {/* Plus badge */}
            <div
              className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center font-black text-sm"
              style={{ background: 'linear-gradient(135deg,#FFD700,#FF8C00)', color: '#1a0a00', border: '2px solid #fff', boxShadow: '0 2px 8px rgba(255,160,0,0.6)' }}
            >
              +
            </div>
          </div>

          {/* Title */}
          <h1 className="font-black text-balance mb-2 leading-tight" style={{
            fontSize: 'clamp(28px,8vw,40px)',
            color: '#fff',
            textShadow: '0 2px 20px rgba(255,200,0,0.4), 0 0 60px rgba(120,60,220,0.3)',
            letterSpacing: '-0.5px',
          }}>
            Получи{' '}
            <span style={{
              color: '#FFD700',
              WebkitTextStroke: '1px rgba(200,100,0,0.4)',
            }}>
              Brawl Pass Plus
            </span>
            {' '}— бесплатно
          </h1>

          <p className="text-balance mb-5 leading-relaxed" style={{ color: 'rgba(255,255,255,0.55)', fontSize: 15 }}>
            Выполни простые задания за 3-5 минут и получи Brawl Pass Plus — эксклюзивные скины, гемы и 30 уровней наград
          </p>

          {/* Live counter */}
          <div
            className="flex items-center gap-3 px-5 py-3 rounded-2xl mb-6"
            style={{
              background: 'rgba(220,40,40,0.1)',
              border: '1.5px solid rgba(220,40,40,0.25)',
            }}
          >
            <div className="relative flex-shrink-0">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
              <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-red-400" style={{ animation: 'ping 1.4s ease-out infinite' }} />
            </div>
            <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>Осталось мест:</span>
            <span
              className="font-black tabular-nums"
              style={{
                fontSize: 18,
                color: flash ? '#FFD700' : '#FC6767',
                transition: 'color 0.3s',
                textShadow: flash ? '0 0 12px #FFD700' : '0 0 8px rgba(252,103,103,0.6)',
              }}
            >
              {mounted ? count : '—'}
            </span>
          </div>

          {/* ── MAIN CTA BUTTON ── */}
          <button
            ref={btnRef}
            onClick={handleCta}
            disabled={pressed}
            className="w-full relative overflow-hidden font-black rounded-2xl"
            style={{
              padding: '18px 24px',
              fontSize: 20,
              color: pressed ? '#fff' : '#1a0a00',
              background: pressed
                ? 'linear-gradient(135deg,#7c3aed,#5b21b6)'
                : 'linear-gradient(135deg,#FFD700 0%,#FF9500 60%,#FF6B00 100%)',
              border: pressed
                ? '3px solid rgba(120,60,220,0.6)'
                : '3px solid rgba(255,255,255,0.35)',
              boxShadow: pressed
                ? '0 6px 24px rgba(120,60,220,0.5)'
                : '0 8px 32px rgba(255,160,0,0.55), inset 0 1px 0 rgba(255,255,255,0.4)',
              transition: 'all 0.25s ease',
              cursor: pressed ? 'default' : 'pointer',
              outline: 'none',
              transform: 'translateY(0)',
            }}
            onMouseEnter={e => {
              if (!pressed) (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
            }}
            onMouseDown={e => {
              if (!pressed) (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(1px) scale(0.98)'
            }}
            onMouseUp={e => {
              if (!pressed) (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'
            }}
          >
            {/* Shimmer overlay */}
            {!pressed && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: 'linear-gradient(105deg,transparent 35%,rgba(255,255,255,0.3) 50%,transparent 65%)',
                  animation: 'btn-shimmer 2.2s ease-in-out infinite',
                }}
              />
            )}
            <span className="relative z-10 flex items-center justify-center gap-2">
              {pressed ? (
                <>
                  <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent" style={{ animation: 'spin 0.8s linear infinite' }} />
                  Открываем задания...
                </>
              ) : (
                <>
                  <GemIcon className="w-6 h-6 flex-shrink-0" />
                  Получить Brawl Pass Plus
                </>
              )}
            </span>
          </button>

          <p className="mt-3 text-xs" style={{ color: 'rgba(255,255,255,0.25)' }}>
            Бесплатно · Без регистрации · 3-5 минут
          </p>
        </section>

        {/* ══ DIVIDER ══════════════════════════════════════════════════════════ */}
        <div className="w-full max-w-md px-4 mb-6">
          <div style={{ height: 1, background: 'linear-gradient(90deg,transparent,rgba(255,215,0,0.2),transparent)' }} />
        </div>

        {/* ══ REWARDS ══════════════════════════════════════════════════════════ */}
        <section className="w-full max-w-md px-4 mb-8">
          <h2 className="text-center font-black text-sm uppercase tracking-widest mb-5" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Что входит в Brawl Pass Plus
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {REWARDS.map((r, i) => (
              <div
                key={i}
                className="rounded-2xl p-4 flex flex-col gap-2"
                style={{
                  background: r.bg,
                  border: `1.5px solid ${r.color}30`,
                  boxShadow: `inset 0 1px 0 ${r.color}10`,
                }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center"
                  style={{ background: `${r.color}18`, border: `1px solid ${r.color}30` }}
                >
                  <r.icon className="w-6 h-6" style={{ color: r.color } as React.CSSProperties} />
                </div>
                <span className="font-black text-sm leading-snug" style={{ color: '#fff' }}>{r.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ══ HOW IT WORKS ═════════════════════════════════════════════════════ */}
        <section className="w-full max-w-md px-4 mb-8">
          <h2 className="text-center font-black text-sm uppercase tracking-widest mb-5" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Как это работает
          </h2>
          <div className="flex flex-col gap-3">
            {[
              { n: '01', text: 'Нажми кнопку «Получить Brawl Pass Plus»', color: '#FFD700' },
              { n: '02', text: 'Пройди простые задания — займёт 3-5 минут', color: '#A855F7' },
              { n: '03', text: 'Brawl Pass Plus активируется на твоём аккаунте', color: '#22C55E' },
            ].map(item => (
              <div
                key={item.n}
                className="flex items-center gap-4 rounded-2xl px-4 py-4"
                style={{
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0"
                  style={{
                    background: `${item.color}18`,
                    border: `1.5px solid ${item.color}40`,
                    color: item.color,
                  }}
                >
                  {item.n}
                </div>
                <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14, lineHeight: 1.5 }}>{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ══ STATS BAR ════════════════════════════════════════════════════════ */}
        <section className="w-full max-w-md px-4 mb-8">
          <div
            className="grid grid-cols-3 rounded-2xl overflow-hidden"
            style={{ border: '1.5px solid rgba(255,215,0,0.15)', background: 'rgba(255,215,0,0.04)' }}
          >
            {[
              { value: '50K+', label: 'Игроков получили' },
              { value: '4.9★', label: 'Средний рейтинг' },
              { value: '5 мин', label: 'Среднее время' },
            ].map((stat, i) => (
              <div
                key={i}
                className="flex flex-col items-center py-5 px-2"
                style={{
                  borderRight: i < 2 ? '1px solid rgba(255,215,0,0.1)' : 'none',
                }}
              >
                <span className="font-black text-xl" style={{ color: '#FFD700' }}>{stat.value}</span>
                <span className="text-xs text-center mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>{stat.label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* ══ REVIEWS ══════════════════════════════════════════════════════════ */}
        <section className="w-full max-w-md px-4 mb-8">
          <h2 className="text-center font-black text-sm uppercase tracking-widest mb-5" style={{ color: 'rgba(255,255,255,0.35)' }}>
            Что говорят игроки
          </h2>
          <div className="flex flex-col gap-3">
            {REVIEWS.map((r, i) => (
              <div
                key={i}
                className="rounded-2xl p-4"
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                <div className="flex items-start gap-3 mb-2">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg,#7C3AED,#4F46E5)', color: '#fff', border: '2px solid rgba(255,255,255,0.15)' }}
                  >
                    {r.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-black text-sm" style={{ color: '#fff' }}>{r.name}</span>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full font-semibold"
                        style={{ background: 'rgba(255,215,0,0.12)', color: '#FFD700', border: '1px solid rgba(255,215,0,0.2)' }}
                      >
                        {r.tag}
                      </span>
                    </div>
                    <div className="flex gap-0.5 mt-1">
                      {Array.from({ length: 5 }).map((_, si) => (
                        <StarIcon
                          key={si}
                          className="w-3.5 h-3.5"
                          style={{ color: si < r.stars ? '#FFD700' : 'rgba(255,255,255,0.15)' }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14, lineHeight: 1.5 }}>{r.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ══ BOTTOM CTA ═══════════════════════════════════════════════════════ */}
        <section className="w-full max-w-md px-4 pb-14">
          <div
            className="rounded-3xl p-6 flex flex-col items-center text-center"
            style={{
              background: 'linear-gradient(135deg,rgba(255,215,0,0.07) 0%,rgba(120,60,220,0.1) 100%)',
              border: '1.5px solid rgba(255,215,0,0.2)',
              boxShadow: '0 0 60px rgba(255,215,0,0.06)',
            }}
          >
            {/* Stars row */}
            <div className="flex items-center gap-1 mb-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <StarIcon key={i} className="w-5 h-5" style={{ color: '#FFD700' }} />
              ))}
            </div>

            <h2 className="font-black text-xl text-balance mb-2" style={{ color: '#fff' }}>
              Готов получить{' '}
              <span style={{ color: '#FFD700' }}>Brawl Pass?</span>
            </h2>
            <p className="text-sm mb-5 text-balance" style={{ color: 'rgba(255,255,255,0.45)' }}>
              Осталось всего{' '}
              <span style={{ color: '#FC6767', fontWeight: 700 }}>{mounted ? count : '—'}</span>
              {' '}мест. Не упусти свой шанс!
            </p>

            {/* Checklist */}
            <div className="w-full flex flex-col gap-2 mb-6">
              {['Эксклюзивный скин бравлера', '500 гемов + 30 уровней', 'Мгновенная активация'].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(34,197,94,0.2)', border: '1px solid rgba(34,197,94,0.4)' }}
                  >
                    <CheckIcon className="w-3 h-3" style={{ color: '#22C55E' } as React.CSSProperties} />
                  </div>
                  <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>{item}</span>
                </div>
              ))}
            </div>

            <button
              onClick={handleCta}
              disabled={pressed}
              className="w-full relative overflow-hidden font-black rounded-2xl"
              style={{
                padding: '18px 24px',
                fontSize: 18,
                color: pressed ? '#fff' : '#1a0a00',
                background: pressed
                  ? 'linear-gradient(135deg,#7c3aed,#5b21b6)'
                  : 'linear-gradient(135deg,#FFD700 0%,#FF9500 60%,#FF6B00 100%)',
                border: pressed ? '2px solid rgba(120,60,220,0.5)' : '2px solid rgba(255,255,255,0.3)',
                boxShadow: pressed
                  ? '0 4px 20px rgba(120,60,220,0.4)'
                  : '0 6px 28px rgba(255,160,0,0.5), inset 0 1px 0 rgba(255,255,255,0.35)',
                cursor: pressed ? 'default' : 'pointer',
                outline: 'none',
                transition: 'all 0.2s ease',
              }}
            >
              {!pressed && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: 'linear-gradient(105deg,transparent 35%,rgba(255,255,255,0.28) 50%,transparent 65%)',
                    animation: 'btn-shimmer 2.2s ease-in-out infinite',
                  }}
                />
              )}
              <span className="relative z-10 flex items-center justify-center gap-2">
                {pressed ? (
                  <>
                    <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent" style={{ animation: 'spin 0.8s linear infinite' }} />
                    Открываем задания...
                  </>
                ) : (
                  <>
                    <LightningIcon className="w-5 h-5 flex-shrink-0" style={{ color: '#1a0a00' } as React.CSSProperties} />
                    Получить бесплатно
                  </>
                )}
              </span>
            </button>

            <p className="text-xs mt-3" style={{ color: 'rgba(255,255,255,0.2)' }}>
              Нажимая кнопку, ты принимаешь условия акции
            </p>
          </div>
        </section>

      </div>

      {/* ── Global styles ── */}
      <style jsx global>{`
        @keyframes sparkle-float {
          0%   { opacity: 0;    transform: translateY(0px) scale(0.8); }
          30%  { opacity: 0.8;  transform: translateY(-14px) scale(1.1); }
          60%  { opacity: 0.4;  transform: translateY(-8px) scale(0.9); }
          100% { opacity: 0;    transform: translateY(-20px) scale(0.7); }
        }
        @keyframes glow-pulse {
          0%, 100% { opacity: 0.7; transform: scale(1); }
          50%       { opacity: 1;   transform: scale(1.08); }
        }
        @keyframes btn-shimmer {
          0%   { transform: translateX(-120%); }
          100% { transform: translateX(220%); }
        }
        @keyframes ping {
          0%   { transform: scale(1);   opacity: 0.7; }
          100% { transform: scale(2.2); opacity: 0; }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        html { scroll-behavior: smooth; }
      `}</style>
    </div>
  )
}
