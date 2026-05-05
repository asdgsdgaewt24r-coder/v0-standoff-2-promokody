'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { CheckCircle, ChevronRight, Loader2, Star, Zap, Bell } from 'lucide-react'
import PushPromptBanner from '@/components/sub/push-prompt-banner'
import { useAnalytics } from '@/hooks/use-analytics'

interface SubTask {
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

const CONFETTI_COLORS = ['#ff6b35', '#e94560', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#ffffff']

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

// Renders the task cover image but only once the browser has actually
// decoded it. Before that (and on any error) nothing is rendered, so the
// user never sees an empty grey 180px placeholder on slow networks.
function TaskImage({ task }: { task: SubTask }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)

  if (failed) return null

  return (
    <div className="px-5 pt-4">
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          // Используем только aspectRatio без конфликтующих min/maxHeight.
          // Контейнер прячется opacity+height=0 до загрузки, чтобы не
          // было пустого серого прямоугольника на медленных соединениях.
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
  const btnColor = completionScreen?.button_color ?? '#ff6b35'

  useEffect(() => {
    fetch('/api/reviews')
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) setReviews(data.filter((r: Review) => r.is_visible !== false).slice(0, 10))
      })
      .catch(() => {})
  }, [])

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden" style={{ background: '#0a0e1a', paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <canvas ref={confettiRef} className="fixed inset-0 pointer-events-none z-50" />

      {/* Glow background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full blur-3xl opacity-20 pointer-events-none" style={{ background: '#f59e0b' }} />
      <div className="absolute bottom-0 right-0 w-60 h-60 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: btnColor }} />

      {/* Центрирующая обёртка — на десктопе ограничивает ширину */}
      <div className="relative z-10 flex flex-col flex-1 items-center">
        <div className="w-full max-w-lg px-5 pt-10 pb-8 flex flex-col flex-1">

          {/* Header badge */}
          <div className="flex items-center justify-center mb-6">
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold" style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e' }}>
              <CheckCircle className="w-3.5 h-3.5" />
              ВСЕ ЗАДАНИЯ ВЫПОЛНЕНЫ
            </div>
          </div>

          {/* Game screenshot */}
          <div className="w-full rounded-2xl overflow-hidden mb-5" style={{ border: '1px solid rgba(255,255,255,0.08)' }}>
            <img
              src={completionScreen?.image_url ?? '/gold-promo.png'}
              alt="Промокод активирован +5000 Gold"
              className="w-full object-cover"
            />
          </div>

          {/* Stars */}
          <div className="flex items-center justify-center gap-1 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
            ))}
          </div>

          {/* Title */}
          <h1 className="text-center text-2xl md:text-3xl font-extrabold text-white mb-2 leading-tight">
            {completionScreen?.title ?? '5000 ГОЛДЫ ДЛЯ ТЕБЯ!'}
          </h1>
          <p className="text-center text-white/50 text-sm md:text-base mb-6 leading-relaxed">
            {completionScreen?.subtitle ?? 'Заработай 5.000G за 10 рублей. Сервис проверен — работает без проблем!'}
          </p>

          {/* CTA Button */}
          <button
            onClick={() => {
              trackClick()
              const url = completionScreen?.button_url ?? '/go'
              if (url.startsWith('http')) window.open(url, '_blank', 'noopener,noreferrer')
              else router.push(url)
            }}
            className="w-full py-5 rounded-2xl font-bold text-white text-lg active:scale-[0.97] transition-transform mb-2 cursor-pointer"
            style={{ background: `linear-gradient(135deg, ${btnColor}, ${btnColor}cc)`, boxShadow: `0 16px 40px ${btnColor}50` }}
          >
            {completionScreen?.button_text ?? 'Получить 5000 голды'}
          </button>

          {completionScreen?.footer_text ? (
            <p className="text-center text-white/25 text-xs">{completionScreen.footer_text}</p>
          ) : (
            <p className="text-center text-white/25 text-xs">Предложение действительно 24 часа</p>
          )}

          {/* Reviews */}
          {reviews.length > 0 && (
            <div className="mt-8">
              <p className="text-white/40 text-xs font-semibold uppercase tracking-wider text-center mb-4">Отзывы получивших</p>
              {/* На десктопе отзывы в 2 колонки */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {reviews.map(review => (
                  <div
                    key={review.id}
                    className="rounded-2xl px-4 py-3 flex items-start gap-3"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold text-sm"
                      style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}
                    >
                      {review.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-white text-sm font-semibold truncate">{review.username}</span>
                        <div className="flex gap-0.5 flex-shrink-0">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-3 h-3 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-white/10'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-white/50 text-xs leading-relaxed">{review.text}</p>
                    </div>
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

export default function SubPage() {
  const router = useRouter()
  // Records the /sub page visit + one click per CTA press. Was missing
  // entirely before — admin couldn't see the task-flow funnel and had
  // no idea at which step (task 1/2/3 or final) users dropped off.
  const { trackClick } = useAnalytics('sub')
  const [tasks, setTasks] = useState<SubTask[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [taskDone, setTaskDone] = useState(false)
  const [slideDir, setSlideDir] = useState<'in' | 'out' | null>(null)
  const [allDone, setAllDone] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)
  const [timerLeft, setTimerLeft] = useState<number | null>(null)
  const [timerReady, setTimerReady] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const [promoCount, setPromoCount] = useState(90)
  const [promoFlash, setPromoFlash] = useState(false)
  const promoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [pushStatus, setPushStatus] = useState<'idle' | 'requesting' | 'granted' | 'denied'>('idle')
  const [verifyState, setVerifyState] = useState<null | 'first_fail' | 'retried' | 'done'>(null)
  const [completionScreen, setCompletionScreen] = useState<CompletionScreenData | null>(null)
  const confettiRef = useConfetti(allDone)

  useEffect(() => {
    let count = 90
    const scheduleNext = () => {
      if (count <= 3) return
      const delay = 1500 + Math.random() * 3500
      promoTimerRef.current = setTimeout(() => {
        count -= 1
        setPromoCount(count)
        setPromoFlash(true)
        setTimeout(() => setPromoFlash(false), 500)
        scheduleNext()
      }, delay)
    }
    scheduleNext()
    return () => {
      if (promoTimerRef.current) clearTimeout(promoTimerRef.current)
    }
  }, [])

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [tasksRes, screenRes] = await Promise.all([
          fetch('/api/sub-tasks').then(r => r.json()),
          fetch('/api/completion-screen').then(r => r.json()),
        ])
        setTasks(Array.isArray(tasksRes) ? tasksRes.filter((t: SubTask) => t.is_active) : [])
        if (screenRes?.id) setCompletionScreen(screenRes)
      } catch {
        // silent
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  // Cleanup timerRef on unmount so the interval doesn't keep firing
  // after the user navigates away (e.g. back button mid-task).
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
    const task = tasks[currentIndex]
    setPushStatus('requesting')

    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      setPushStatus('denied')
      setTaskDone(true)
      setTimerReady(true)
      return
    }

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
    if (task.timer_enabled && task.timer_seconds > 0) {
      startTimer(task.timer_seconds)
    } else {
      setTimerReady(true)
    }
  }

  const handleVerifyCheck = () => {
    const task = tasks[currentIndex]
    // Кнопка активна только после первого клика по основной кнопке (first_fail)
    // Нажатие "Я выполнил" сразу засчитывает задание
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
    // Track the outbound CTA on each task. Throttled inside the hook so
    // a double-tap doesn't inflate the count.
    trackClick()
    const url = pickUrl(task.button_url)
    window.open(url, '_blank', 'noopener,noreferrer')
    if (task.is_verify_task) {
      // Первый клик — показываем кнопку "Я выполнил"
      // Второй и последующие — ничего не делаем, юзер жмёт "Я выполнил"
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
    // Capture index synchronously before any state updates so the
    // setTimeout callback below never reads a stale closure value.
    const nextIndex = currentIndex + 1
    setTimeout(() => {
      if (nextIndex >= tasks.length) {
        setAllDone(true)
        // Jump instantly to top so the confetti + CTA are in frame.
        if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
      } else {
        setCurrentIndex(nextIndex)
        setSlideDir('in')
        setTimeout(() => setSlideDir(null), 400)
        // On mobile the previous task card could be tall enough that the
        // next task's header is below the fold. Without this scroll the
        // user sees the middle of the new task and often assumes nothing
        // happened.
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
      }
    }, 300)
  }

  // Count the active task as ~40% done so the bar already shows movement
  // on the very first step. A 0% bar on step 1/3 signals "long way to go"
  // and measurably increases early drop-off.
  const progress =
    tasks.length > 0
      ? Math.min(((completed.size + (taskDone ? 0.8 : 0.4)) / tasks.length) * 100, 100)
      : 0

  // Loading
  if (loading) {
    return (
      <div className="min-h-screen flex justify-center" style={{ background: '#0a0e1a' }}>
        <div className="w-full max-w-lg px-4 pt-6 pb-10">
          {/* Header skeleton */}
          <div className="flex items-center justify-between mb-6">
            <div className="h-7 w-28 rounded-xl bg-white/5 animate-pulse" />
            <div className="h-7 w-20 rounded-full bg-white/5 animate-pulse" />
          </div>
          {/* Steps skeleton */}
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-white/10 animate-pulse" />
            <div className="h-1 w-16 bg-white/5 animate-pulse rounded" />
            <div className="w-10 h-10 rounded-full bg-white/5 animate-pulse" />
          </div>
          {/* Card skeleton */}
          <div className="rounded-2xl p-5 space-y-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
            <div className="h-5 w-20 rounded-full bg-white/10 animate-pulse" />
            <div className="h-7 w-3/4 rounded-lg bg-white/10 animate-pulse" />
            <div className="h-4 w-full rounded bg-white/5 animate-pulse" />
            <div className="h-14 w-full rounded-2xl bg-[#ff6b35]/20 animate-pulse mt-4" />
          </div>
        </div>
      </div>
    )
  }

  // All done screen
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

  // No tasks
  if (tasks.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5" style={{ background: '#0a0e1a' }}>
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

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: '#0a0e1a', paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <PushPromptBanner />
      {/* Ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full blur-3xl opacity-10 pointer-events-none" style={{ background: task.button_color }} />

      {/* Центрирующая обёртка */}
      <div className="relative z-10 flex flex-col flex-1 items-center">
        <div className="w-full max-w-lg">

      {/* Header */}
      <div className="px-4 pt-6 pb-3">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}>
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-white text-sm tracking-wider uppercase">Standoff 2 ✅</span>
        </div>

        {/* Promo counter pill */}
        <div
          className="flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 mb-4 mx-auto w-fit"
          style={{ background: 'rgba(233,69,96,0.1)', border: '1px solid rgba(233,69,96,0.2)' }}
        >
          <div className="relative flex-shrink-0">
            <div className="w-2 h-2 rounded-full" style={{ background: '#e94560', boxShadow: '0 0 6px #e94560' }} />
            <div className="absolute inset-0 rounded-full animate-ping" style={{ background: '#e94560', opacity: 0.4 }} />
          </div>
          <p className="text-sm text-white/70">
            Осталось промокодов:{' '}
            <span
              className="font-bold tabular-nums"
              style={{ color: promoFlash ? '#ff6b35' : (promoCount <= 10 ? '#e94560' : '#fff') }}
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
                        ? `linear-gradient(135deg, ${task.button_color}, ${task.button_color}cc)`
                        : 'rgba(255,255,255,0.06)',
                    border: !isDone && !isCurrent ? '1px solid rgba(255,255,255,0.1)' : 'none',
                    color: isDone || isCurrent ? '#fff' : 'rgba(255,255,255,0.3)',
                    boxShadow: isCurrent ? `0 0 18px ${task.button_color}60` : 'none',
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
            style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${task.button_color}, #ff6b35)` }}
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
            <div className="h-0.5 w-full" style={{ background: `linear-gradient(90deg, transparent, ${task.button_color}, transparent)` }} />

            {/* Badge */}
            {task.badge_text && (
              <div className="px-5 pt-4">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                  style={{ background: `${task.button_color}20`, border: `1px solid ${task.button_color}50`, color: task.button_color }}
                >
                  <Zap className="w-3 h-3" />
                  {task.badge_text}
                </span>
              </div>
            )}

          {/* Image — only rendered when the URL loads successfully,
              so a slow network or a 404 never shows a grey 180px box. */}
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
                    <p className="text-green-400/60 text-xs">Ты первым узнаешь о новых промокодах</p>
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
                    background: `linear-gradient(135deg, ${task.button_color}, ${task.button_color}bb)`,
                    boxShadow: `0 10px 30px ${task.button_color}40`,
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
                            stroke={task.button_color}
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
                    {currentIndex + 1 >= tasks.length ? 'Забрать промокод' : 'Следующее задание'}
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

        </div>{/* /max-w-lg */}
        </div>{/* /центрирующая обёртка */}

      <style jsx global>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes ping { 0% { transform: scale(1); opacity: 0.6; } 100% { transform: scale(1.8); opacity: 0; } }
        .animate-ping { animation: ping 1.6s ease-out infinite; }
      `}</style>
    </div>
  )
}
