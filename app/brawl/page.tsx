'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, ChevronRight, Loader2, Star, Zap, Bell } from 'lucide-react'
import PushPromptBanner from '@/components/sub/push-prompt-banner'
import { useAnalytics } from '@/hooks/use-analytics'

interface BrawlTask {
  id: string
  position: number
  title: string
  description: string
  image_url: string | null
  image_position: string
  image_scale: number
  image_fit: string
  button_text: string
  button_url: string
  button_color: string
  badge_text: string | null
  is_active: boolean
  timer_enabled: boolean
  timer_seconds: number
  is_push_task: boolean
  is_verify_task: boolean
}

interface CompletionScreenData {
  title: string
  subtitle: string
  button_text: string
  button_url: string
  button_color: string
  footer_text: string | null
  image_url: string | null
}

interface Particle {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  color: string
  size: number
  rotation: number
  rotSpeed: number
  life: number
}

// Brawl Stars palette for confetti
const CONFETTI_COLORS = ['#FFD700', '#FF8C00', '#A855F7', '#3B82F6', '#22C55E', '#F43F5E', '#FACC15']

function useConfetti(active: boolean) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const rafRef = useRef<number>(0)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    for (let i = 0; i < 120; i++) {
      particlesRef.current.push({
        id: i,
        x: canvas.width / 2 + (Math.random() - 0.5) * 200,
        y: canvas.height * 0.4,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 1.5) * 12,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 8,
        life: 1,
      })
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particlesRef.current = particlesRef.current.filter(p => p.life > 0)
      particlesRef.current.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.35
        p.vx *= 0.99
        p.rotation += p.rotSpeed
        p.life -= 0.012
        ctx.save()
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.translate(p.x, p.y)
        ctx.rotate((p.rotation * Math.PI) / 180)
        ctx.fillStyle = p.color
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
        ctx.restore()
      })
      if (particlesRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(animate)
      }
    }
    rafRef.current = requestAnimationFrame(animate)
    return () => {
      cancelAnimationFrame(rafRef.current)
      window.removeEventListener('resize', resize)
    }
  }, [active])

  return canvasRef
}

interface Review {
  id: number
  username: string
  rating: number
  text: string
  is_visible?: boolean
}

function TaskImage({ task }: { task: BrawlTask }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  if (failed) return null

  return (
    <div className="px-5 pt-4">
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          aspectRatio: loaded ? '16/7' : undefined,
          height: loaded ? undefined : 0,
          opacity: loaded ? 1 : 0,
          background: 'rgba(255,255,255,0.03)',
          border: loaded ? '1px solid rgba(255,255,255,0.05)' : 'none',
          transition: 'opacity 250ms ease',
        }}
      >
        <img
          src={task.image_url || ''}
          alt={task.title}
          crossOrigin="anonymous"
          style={{
            width: '100%',
            height: '100%',
            objectFit: (task.image_fit || 'cover') as 'cover' | 'contain' | 'fill',
            objectPosition: task.image_position || 'center',
            transform: `scale(${(task.image_scale || 100) / 100})`,
            transformOrigin: task.image_position || 'center',
          }}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      </div>
    </div>
  )
}

function CompletionScreen({
  completionScreen,
  confettiRef,
  router,
  trackClick,
}: {
  completionScreen: CompletionScreenData | null
  confettiRef: React.RefObject<HTMLCanvasElement | null>
  router: ReturnType<typeof useRouter>
  trackClick: () => void
}) {
  const [reviews, setReviews] = useState<Review[]>([])
  const btnColor = completionScreen?.button_color ?? '#FFD700'

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/brawl-reviews', { signal: controller.signal })
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setReviews(data.filter((r: Review) => r.is_visible !== false).slice(0, 10))
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden" style={{ background: '#0d0a1a', paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <canvas ref={confettiRef} className="fixed inset-0 pointer-events-none z-50" />

      {/* Glow background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full blur-3xl opacity-20" style={{ background: 'radial-gradient(circle, #A855F7 0%, transparent 70%)' }} />
        <div className="absolute bottom-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-15" style={{ background: 'radial-gradient(circle, #FFD700 0%, transparent 70%)' }} />
      </div>

      <div className="relative z-10 flex flex-col flex-1 items-center">
        <div className="w-full max-w-lg px-4 pt-10 pb-10">

          {/* Trophy icon */}
          <div className="flex justify-center mb-6">
            <div
              className="w-24 h-24 rounded-3xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #FFD700, #FF8C00)', boxShadow: '0 0 60px rgba(255,215,0,0.5)' }}
            >
              <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"/>
                <path d="M5 3H3v4c0 2.21 1.79 4 4 4h1V9H7C5.9 9 5 8.1 5 7V3zm14 0h-2v4c0 1.1-.9 2-2 2h-1v2h1c2.21 0 4-1.79 4-4V3zM9 17v1a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-1H9z"/>
              </svg>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-3xl font-black text-center text-white mb-3 leading-tight text-balance">
            {completionScreen?.title || 'Brawl Pass Plus получен!'}
          </h1>
          <p className="text-center text-white/60 mb-8 leading-relaxed text-balance">
            {completionScreen?.subtitle || 'Все задания выполнены. Твой Brawl Pass Plus уже активируется!'}
          </p>

          {/* Completion image */}
          {completionScreen?.image_url && (
            <div className="rounded-3xl overflow-hidden mb-6" style={{ border: '1px solid rgba(255,215,0,0.2)' }}>
              <img src={completionScreen.image_url} alt="Brawl Pass" className="w-full object-cover" crossOrigin="anonymous" />
            </div>
          )}

          {/* CTA Button */}
          <button
            onClick={() => {
              trackClick()
              const url = completionScreen?.button_url
              if (url) {
                if (url.startsWith('http')) window.open(url, '_blank', 'noopener,noreferrer')
                else router.push(url)
              }
            }}
            className="w-full py-5 rounded-2xl font-black text-white text-lg flex items-center justify-center gap-2 active:scale-[0.97] transition-all duration-200 mb-4"
            style={{
              background: `linear-gradient(135deg, ${btnColor}, ${btnColor}bb)`,
              boxShadow: `0 12px 40px ${btnColor}50`,
            }}
          >
            {completionScreen?.button_text || 'Получить Brawl Pass Plus'}
            <ChevronRight className="w-5 h-5" />
          </button>

          {completionScreen?.footer_text && (
            <p className="text-center text-white/30 text-xs mb-8">{completionScreen.footer_text}</p>
          )}

          {/* Reviews */}
          {reviews.length > 0 && (
            <div className="mt-4">
              <p className="text-center text-white/40 text-xs mb-4 uppercase tracking-wider font-semibold">Отзывы игроков</p>
              <div className="space-y-3">
                {reviews.map(r => (
                  <div key={r.id} className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                    <div className="flex items-center gap-3 mb-2">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                        style={{ background: 'linear-gradient(135deg, #A855F7, #7C3AED)' }}
                      >
                        {r.username.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-white truncate">{r.username}</p>
                        <div className="flex gap-0.5 mt-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-3 h-3 ${i < r.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/20'}`} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="text-white/60 text-sm leading-relaxed">{r.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function BrawlPage() {
  const router = useRouter()
  const { trackClick } = useAnalytics('brawl')

  const [tasks, setTasks] = useState<BrawlTask[]>([])
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [allDone, setAllDone] = useState(false)
  const [taskDone, setTaskDone] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [slideDir, setSlideDir] = useState<'in' | 'out' | null>(null)
  const [timerLeft, setTimerLeft] = useState<number | null>(null)
  const [timerReady, setTimerReady] = useState(false)
  const [pushStatus, setPushStatus] = useState<'idle' | 'requesting' | 'granted' | 'denied'>('idle')
  const [verifyState, setVerifyState] = useState<null | 'first_fail' | 'done'>(null)
  const [completionScreen, setCompletionScreen] = useState<CompletionScreenData | null>(null)
  const [promoCount, setPromoCount] = useState(Math.floor(Math.random() * 18) + 7)
  const [promoFlash, setPromoFlash] = useState(false)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const promoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const confettiRef = useConfetti(allDone)

  useEffect(() => {
    const load = async () => {
      try {
        const [tasksRes, screenRes] = await Promise.all([
          fetch('/api/brawl-tasks').then(r => r.json()),
          fetch('/api/brawl-completion-screen').then(r => r.json()),
        ])
        if (Array.isArray(tasksRes)) {
          setTasks(tasksRes.filter((t: BrawlTask) => t.is_active))
        }
        if (screenRes?.title) setCompletionScreen(screenRes)
      } catch {
        // silent
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Promo counter: random decrement to create urgency
  useEffect(() => {
    promoTimerRef.current = setInterval(() => {
      if (Math.random() > 0.7) {
        setPromoCount(prev => {
          if (prev <= 3) return prev
          setPromoFlash(true)
          setTimeout(() => setPromoFlash(false), 600)
          return prev - 1
        })
      }
    }, 8000)
    return () => {
      if (promoTimerRef.current) clearInterval(promoTimerRef.current)
    }
  }, [])

  // Cleanup timerRef on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [])

  const startTimer = (seconds: number) => {
    setTimerReady(false)
    setTimerLeft(seconds)
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setTimerLeft((prev) => {
        if (prev === null || prev <= 1) {
          clearInterval(timerRef.current!)
          setTimerReady(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)
  }

  const handlePushTask = async () => {
    setPushStatus('requesting')
    try {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        setPushStatus('granted')
        try {
          const reg = await navigator.serviceWorker.ready
          const existing = await reg.pushManager.getSubscription()
          let sub = existing
          if (!sub) {
            const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
            if (!vapidKey) throw new Error('VAPID key missing')
            const padding = '='.repeat((4 - (vapidKey.length % 4)) % 4)
            const base64 = (vapidKey + padding).replace(/-/g, '+').replace(/_/g, '/')
            const rawData = window.atob(base64)
            const uint8Key = new Uint8Array(rawData.length)
            for (let i = 0; i < rawData.length; i++) uint8Key[i] = rawData.charCodeAt(i)
            sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: uint8Key })
          }
          await fetch('/api/push/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sub.toJSON()),
          })
        } catch {
          // silent
        }
      } else {
        setPushStatus('denied')
      }
    } catch {
      setPushStatus('denied')
    }

    setTaskDone(true)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 2500)
    const task = tasks[currentIndex]
    if (task.timer_enabled && task.timer_seconds > 0) {
      startTimer(task.timer_seconds)
    } else {
      setTimerReady(true)
    }
  }

  const handleVerifyCheck = () => {
    const task = tasks[currentIndex]
    if (verifyState === 'first_fail') {
      setVerifyState('done')
      setTaskDone(true)
      setTimerReady(false)
      if (task.timer_enabled && task.timer_seconds > 0) {
        startTimer(task.timer_seconds)
      } else {
        setTimerReady(true)
      }
    }
  }

  const pickUrl = (raw: string): string => {
    const urls = raw.split('|').map(u => u.trim()).filter(Boolean)
    if (urls.length === 0) return raw
    return urls[Math.floor(Math.random() * urls.length)]
  }

  const handleTaskButton = () => {
    const task = tasks[currentIndex]
    if (task.is_push_task) {
      handlePushTask()
      return
    }
    trackClick()
    const url = pickUrl(task.button_url)
    window.open(url, '_blank', 'noopener,noreferrer')
    if (task.is_verify_task) {
      if (verifyState === null) setVerifyState('first_fail')
      return
    }
    setTaskDone(true)
    setShowSuccess(true)
    setTimeout(() => setShowSuccess(false), 2000)
    if (task.timer_enabled && task.timer_seconds > 0) {
      startTimer(task.timer_seconds)
    } else {
      setTimerReady(true)
    }
  }

  const handleNext = () => {
    const task = tasks[currentIndex]
    const newCompleted = new Set(completed)
    newCompleted.add(task.id)
    setCompleted(newCompleted)
    setTaskDone(false)
    setShowSuccess(false)
    setTimerLeft(null)
    setTimerReady(false)
    setVerifyState(null)
    if (timerRef.current) clearInterval(timerRef.current)
    setSlideDir('out')
    const nextIndex = currentIndex + 1
    setTimeout(() => {
      if (nextIndex >= tasks.length) {
        setAllDone(true)
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
      } else {
        setCurrentIndex(nextIndex)
        setSlideDir('in')
        setTimeout(() => setSlideDir(null), 400)
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      }
    }, 300)
  }

  // Прогресс начинается с 0 и растёт только после выполнения задания.
  // Частичный вклад (0.5) добавляется только когда taskDone = true,
  // чтобы не показывать «начатый» прогресс до первого действия.
  const progress =
    tasks.length > 0
      ? Math.min(((completed.size + (taskDone ? 0.5 : 0)) / tasks.length) * 100, 100)
      : 0

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center" style={{ background: '#0d0a1a' }}>
        <div className="w-full max-w-lg px-4 pt-6 pb-10">
          <div className="flex items-center justify-between mb-6">
            <div className="h-7 w-28 rounded-xl bg-white/5 animate-pulse" />
            <div className="h-7 w-20 rounded-full bg-white/5 animate-pulse" />
          </div>
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-white/10 animate-pulse" />
            <div className="h-1 w-16 bg-white/5 animate-pulse rounded" />
            <div className="w-10 h-10 rounded-full bg-white/5 animate-pulse" />
          </div>
          <div className="rounded-2xl p-5 space-y-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
            <div className="h-5 w-20 rounded-full bg-white/10 animate-pulse" />
            <div className="h-7 w-3/4 rounded-lg bg-white/10 animate-pulse" />
            <div className="h-4 w-full rounded bg-white/5 animate-pulse" />
            <div className="h-14 w-full rounded-2xl bg-yellow-400/20 animate-pulse mt-4" />
          </div>
        </div>
      </div>
    )
  }

  if (allDone) {
    return (
      <CompletionScreen
        completionScreen={completionScreen}
        confettiRef={confettiRef}
        router={router}
        trackClick={trackClick}
      />
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5" style={{ background: '#0d0a1a' }}>
        <div className="text-center">
          <Zap className="w-10 h-10 mx-auto mb-3 text-white/20" />
          <p className="text-white/40 text-sm">Заданий пока нет. Зайди позже.</p>
        </div>
      </div>
    )
  }

  const task = tasks[currentIndex]

  const cardStyle: React.CSSProperties = {
    opacity: slideDir === 'out' ? 0 : 1,
    transform: slideDir === 'out'
      ? 'translateX(-40px) scale(0.97)'
      : slideDir === 'in'
        ? 'translateX(40px) scale(0.97)'
        : 'translateX(0) scale(1)',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  }

  // Brawl Stars accent color: yellow/gold
  const ACCENT = task.button_color || '#FFD700'

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: '#0d0a1a', paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <PushPromptBanner />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: ACCENT }} />

      <div className="relative z-10 flex flex-col flex-1 items-center">
        <div className="w-full max-w-lg">

          {/* Header */}
          <div className="px-4 pt-6 pb-3">
            {/* Logo */}
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FFD700, #A855F7)' }}>
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <span className="font-bold text-white text-sm tracking-wider uppercase">Brawl Pass Plus</span>
            </div>

            {/* Promo counter pill */}
            <div
              className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 mb-4 mx-auto w-fit"
              style={{ background: 'rgba(168,85,247,0.1)', border: '1px solid rgba(168,85,247,0.25)' }}
            >
              <div className="relative flex-shrink-0">
                <div className="w-2 h-2 rounded-full" style={{ background: '#A855F7', boxShadow: '0 0 6px #A855F7' }} />
                <div className="absolute inset-0 rounded-full animate-ping" style={{ background: '#A855F7', opacity: 0.4 }} />
              </div>
              <p className="text-sm text-white/70">
                Осталось Brawl Pass:{' '}
                <span
                  className="font-bold tabular-nums"
                  style={{ color: promoFlash ? '#FFD700' : (promoCount <= 10 ? '#F43F5E' : '#fff') }}
                >
                  {promoCount}
                </span>
              </p>
            </div>

            {/* Step dots */}
            <div className="flex items-center justify-center gap-3 mb-4">
              {tasks.map((t, i) => {
                const isDone = completed.has(t.id)
                const isCurrent = i === currentIndex
                return (
                  <div key={t.id} className="flex items-center gap-3">
                    <div
                      className="rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500"
                      style={{
                        width: isCurrent ? 40 : 32,
                        height: isCurrent ? 40 : 32,
                        background: isDone
                          ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                          : isCurrent
                            ? `linear-gradient(135deg, ${ACCENT}, ${ACCENT}cc)`
                            : 'rgba(255,255,255,0.06)',
                        border: !isDone && !isCurrent ? '1px solid rgba(255,255,255,0.1)' : 'none',
                        color: isDone || isCurrent ? '#fff' : 'rgba(255,255,255,0.3)',
                        boxShadow: isCurrent ? `0 0 18px ${ACCENT}60` : 'none',
                      }}
                    >
                      {isDone ? <CheckCircle className="w-4 h-4" /> : i + 1}
                    </div>
                    {i < tasks.length - 1 && (
                      <div className="h-px w-8 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                        <div className="h-full rounded-full transition-all duration-700" style={{ width: isDone ? '100%' : '0%', background: '#22c55e' }} />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Progress bar */}
            <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.07)' }}>
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${ACCENT}, #A855F7)` }}
              />
            </div>
          </div>

          {/* Task card */}
          <div className="px-4 pb-6 pt-2">
            <div style={cardStyle}>
              <div
                className="rounded-3xl overflow-hidden"
                style={{
                  background: 'linear-gradient(160deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                {/* Color accent top line */}
                <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, transparent, ${ACCENT}, transparent)` }} />

                {/* Badge */}
                {task.badge_text && (
                  <div className="px-5 pt-4">
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                      style={{ background: `${ACCENT}20`, border: `1px solid ${ACCENT}50`, color: ACCENT }}
                    >
                      <Zap className="w-3 h-3" />
                      {task.badge_text}
                    </span>
                  </div>
                )}

                {task.image_url && <TaskImage task={task} />}

                {/* Title & Description */}
                <div className="px-5 pt-5 pb-1">
                  <h2 className="text-xl font-bold text-white mb-2 leading-snug">
                    {task.title}
                  </h2>
                  <p className="text-white/50 text-sm leading-relaxed">
                    {task.description}
                  </p>
                </div>

                {/* Actions */}
                <div className="px-5 pb-5 pt-4 space-y-3">

                  {/* Push granted banner */}
                  {task.is_push_task && taskDone && (
                    <div className="flex items-center gap-3 rounded-2xl px-4 py-3" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)' }}>
                      <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                      <div>
                        <p className="font-semibold text-sm text-green-400">Уведомления включены!</p>
                        <p className="text-green-400/60 text-xs">Ты первым узнаешь о событиях Brawl Stars</p>
                      </div>
                    </div>
                  )}

                  {/* Success flash */}
                  {showSuccess && !task.is_push_task && (
                    <div className="flex items-center gap-3 rounded-2xl px-4 py-3" style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)' }}>
                      <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                      <p className="text-green-400 font-semibold text-sm">{"Отлично! Нажми «Следующее задание»"}</p>
                    </div>
                  )}

                  {/* Main action button */}
                  {!taskDone && verifyState !== 'done' && (
                    <button
                      onClick={handleTaskButton}
                      disabled={pushStatus === 'requesting'}
                      className="w-full py-4 rounded-2xl font-bold text-white text-base flex items-center justify-center gap-2 active:scale-[0.97] transition-all duration-200 disabled:opacity-60"
                      style={{
                        background: `linear-gradient(135deg, ${ACCENT}, ${ACCENT}bb)`,
                        boxShadow: `0 10px 30px ${ACCENT}40`,
                        color: ACCENT === '#FFD700' || ACCENT === '#FACC15' ? '#1a1000' : '#fff',
                      }}
                    >
                      {pushStatus === 'requesting' ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          Запрашиваем разрешение...
                        </>
                      ) : (
                        <>
                          {task.is_push_task && <Bell className="w-5 h-5" />}
                          {task.button_text}
                          {!task.is_push_task && <ChevronRight className="w-5 h-5" />}
                        </>
                      )}
                    </button>
                  )}

                  {/* Verify task UI */}
                  {task.is_verify_task && !taskDone && verifyState !== 'done' && (
                    <div className="space-y-3">
                      {verifyState === 'first_fail' && (
                        <div className="flex items-start gap-3 rounded-2xl px-4 py-3" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
                          <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <svg className="w-3 h-3 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-red-400 font-semibold text-sm">Задание не выполнено</p>
                            <p className="text-red-400/60 text-xs mt-0.5">Сначала перейди по ссылке выше и выполни задание</p>
                          </div>
                        </div>
                      )}
                      {verifyState === 'first_fail' && (
                        <div className="flex items-center gap-2 rounded-2xl px-4 py-3" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
                          <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />
                          <p className="text-green-400/80 text-xs">{"Отлично! Нажми «Я выполнил»"}</p>
                        </div>
                      )}
                      <button
                        onClick={handleVerifyCheck}
                        disabled={verifyState === null}
                        className="w-full py-4 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-all duration-300 active:scale-[0.97]"
                        style={verifyState === null ? {
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px solid rgba(255,255,255,0.07)',
                          color: 'rgba(255,255,255,0.2)',
                          cursor: 'not-allowed',
                        } : {
                          background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                          boxShadow: '0 10px 28px rgba(34,197,94,0.3)',
                          color: '#fff',
                        }}
                      >
                        <CheckCircle className="w-5 h-5" />
                        Я выполнил
                      </button>
                      {verifyState === null && (
                        <p className="text-center text-white/30 text-xs">Сначала нажми кнопку выше и выполни задание</p>
                      )}
                    </div>
                  )}

                  {/* Timer + Next button */}
                  {(taskDone || verifyState === 'done') && (
                    <div className="space-y-3">
                      {task.timer_enabled && !timerReady && timerLeft !== null && (
                        <div className="rounded-2xl p-4 text-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}>
                          <p className="text-white/40 text-xs mb-3">Проверяем подписку...</p>
                          <div className="relative w-16 h-16 mx-auto mb-2">
                            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                              <circle cx="32" cy="32" r="27" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" />
                              <circle
                                cx="32" cy="32" r="27"
                                fill="none"
                                stroke={ACCENT}
                                strokeWidth="5"
                                strokeLinecap="round"
                                strokeDasharray={`${2 * Math.PI * 27}`}
                                strokeDashoffset={`${2 * Math.PI * 27 * (1 - (timerLeft ?? 0) / task.timer_seconds)}`}
                                style={{ transition: 'stroke-dashoffset 1s linear' }}
                              />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="text-xl font-bold text-white tabular-nums">{timerLeft}</span>
                            </div>
                          </div>
                          <p className="text-white/30 text-xs">сек осталось</p>
                        </div>
                      )}

                      <button
                        onClick={timerReady ? handleNext : undefined}
                        disabled={!timerReady}
                        className="w-full py-4 rounded-2xl font-bold text-white text-base flex items-center justify-center gap-2 transition-all duration-300 active:scale-[0.97]"
                        style={timerReady ? {
                          background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                          boxShadow: '0 10px 28px rgba(34,197,94,0.3)',
                        } : {
                          background: 'rgba(255,255,255,0.05)',
                          border: '1px solid rgba(255,255,255,0.07)',
                          opacity: 0.5,
                          cursor: 'not-allowed',
                        }}
                      >
                        <CheckCircle className="w-5 h-5" />
                        {currentIndex + 1 >= tasks.length ? 'Забрать Brawl Pass' : 'Следующее задание'}
                        <ChevronRight className="w-5 h-5" />
                      </button>

                      {!timerReady && task.timer_enabled && (
                        <p className="text-center text-white/30 text-xs">Кнопка появится после таймера</p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Step counter */}
              <p className="text-center text-white/25 text-xs mt-3">
                {currentIndex + 1} / {tasks.length} заданий
              </p>
            </div>
          </div>

        </div>
      </div>

      <style jsx global>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes ping { 0% { transform: scale(1); opacity: 0.6; } 100% { transform: scale(1.8); opacity: 0; } }
        .animate-ping { animation: ping 1.6s ease-out infinite; }
      `}</style>
    </div>
  )
}
