'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle, ChevronRight, Loader2, Star, Zap, Trophy, Bell } from 'lucide-react'

interface SubTask {
  id: string
  position: number
  title: string
  description: string
  image_url: string | null
  button_text: string
  button_url: string
  button_color: string
  badge_text: string | null
  is_active: boolean
  timer_enabled: boolean
  timer_seconds: number
  is_push_task: boolean
}

// Confetti particle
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

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    // Spawn burst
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
    return () => cancelAnimationFrame(rafRef.current)
  }, [active])

  return canvasRef
}

export default function SubPage() {
  const router = useRouter()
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
  const confettiRef = useConfetti(allDone)

  // Promo counter: 90 -> ~3 over 4 minutes with random intervals
  useEffect(() => {
    let count = 90
    // Total drops: ~87 over 240 sec => avg 2.75 sec per drop, range 1.5-5 sec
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
    const fetchTasks = async () => {
      try {
        const supabase = createClient()
        const { data, error } = await supabase
          .from('sub_tasks')
          .select('*')
          .eq('is_active', true)
          .order('position', { ascending: true })
        if (error) throw error
        setTasks(data || [])
      } catch (err) {
        console.error('[v0] Error fetching tasks:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchTasks()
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
      // Browser doesn't support push — skip gracefully
      setPushStatus('denied')
      setTaskDone(true)
      setTimerReady(true)
      return
    }

    try {
      const permission = await Notification.requestPermission()
      if (permission === 'granted') {
        setPushStatus('granted')
        // Subscribe via service worker
        const reg = await navigator.serviceWorker.ready
        const existing = await reg.pushManager.getSubscription()
        const sub = existing || await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
        })
        await fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ subscription: sub }),
        })
      } else {
        setPushStatus('denied')
      }
    } catch (err) {
      console.error('[v0] Push subscribe error:', err)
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

  const handleTaskButton = () => {
    const task = tasks[currentIndex]

    if (task.is_push_task) {
      handlePushTask()
      return
    }

    window.open(task.button_url, '_blank', 'noopener,noreferrer')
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
    setTimerLeft(null)
    setTimerReady(false)
    if (timerRef.current) clearInterval(timerRef.current)
    setSlideDir('out')

    setTimeout(() => {
      if (currentIndex + 1 >= tasks.length) {
        setAllDone(true)
      } else {
        setCurrentIndex(currentIndex + 1)
        setSlideDir('in')
        setTimeout(() => setSlideDir(null), 400)
      }
    }, 300)
  }

  const progress = tasks.length > 0 ? (completed.size / tasks.length) * 100 : 0

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'radial-gradient(ellipse at top, #0f172a 0%, #0a0e1a 100%)' }}>
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full border-4 border-[#ff6b35]/20 border-t-[#ff6b35] animate-spin" />
            <Zap className="w-6 h-6 text-[#ff6b35] absolute inset-0 m-auto" />
          </div>
          <p className="text-[#8892a0] text-sm">Загружаем задания...</p>
        </div>
      </div>
    )
  }

  if (allDone) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden" style={{ background: 'radial-gradient(ellipse at top, #0f172a 0%, #0a0e1a 100%)' }}>
        <canvas ref={confettiRef} className="fixed inset-0 pointer-events-none z-50" />

        {/* Glow bg */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-20 blur-3xl" style={{ background: 'radial-gradient(circle, #f59e0b, transparent)' }} />
        </div>

        <div className="text-center max-w-sm mx-auto relative z-10">
          {/* Trophy icon with rings */}
          <div className="relative flex items-center justify-center mb-8">
            <div className="absolute w-32 h-32 rounded-full border-2 border-yellow-400/20 animate-ping" />
            <div className="absolute w-24 h-24 rounded-full border-2 border-yellow-400/30" />
            <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}>
              <Trophy className="w-10 h-10 text-white" />
            </div>
          </div>

          <div className="flex items-center justify-center gap-1 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" style={{ animationDelay: `${i * 0.1}s` }} />
            ))}
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3 text-balance">
            Все задания выполнены!
          </h1>
          <p className="text-[#8892a0] mb-8 leading-relaxed">
            Отлично! Ты выполнил все задания и заслужил свой эксклюзивный промокод на нож.
          </p>

          <button
            onClick={() => router.push('/go')}
            className="w-full py-4 rounded-2xl font-bold text-white text-lg relative overflow-hidden group active:scale-95 transition-transform"
            style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              Получить промокод
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'linear-gradient(135deg, #e94560, #ff6b35)' }} />
          </button>

          <p className="text-[#8892a0]/60 text-xs mt-4">Промокод действителен 24 часа</p>
        </div>
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'radial-gradient(ellipse at top, #0f172a 0%, #0a0e1a 100%)' }}>
        <div className="text-center text-[#8892a0]">
          <Zap className="w-10 h-10 mx-auto mb-4 opacity-40" />
          <p>Заданий пока нет. Зайди позже.</p>
        </div>
      </div>
    )
  }

  const task = tasks[currentIndex]

  const cardStyle: React.CSSProperties = {
    opacity: slideDir === 'out' ? 0 : 1,
    transform: slideDir === 'out'
      ? 'translateX(-60px) scale(0.95)'
      : slideDir === 'in'
        ? 'translateX(60px) scale(0.95)'
        : 'translateX(0) scale(1)',
    transition: slideDir !== null ? 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)' : 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
  }

  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden" style={{ background: 'radial-gradient(ellipse at top, #0f172a 0%, #0a0e1a 100%)' }}>
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full blur-3xl opacity-10 transition-all duration-1000"
          style={{ background: `radial-gradient(circle, ${task.button_color}, transparent)` }}
        />
      </div>

      {/* Top header */}
      <div className="relative z-10 px-4 pt-10 pb-2 max-w-lg mx-auto w-full">
        {/* Logo / Title */}
        <div className="flex items-center justify-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}>
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white text-sm tracking-wider uppercase">Standoff 2 Rewards</span>
        </div>

        {/* Promo counter */}
        <div
          className="flex items-center justify-center gap-3 rounded-2xl px-5 py-3 mb-6 mx-auto max-w-xs"
          style={{
            background: 'linear-gradient(135deg, rgba(233,69,96,0.12), rgba(255,107,53,0.12))',
            border: '1px solid rgba(233,69,96,0.25)',
          }}
        >
          <div className="relative flex-shrink-0">
            <div
              className="w-2.5 h-2.5 rounded-full"
              style={{ background: '#e94560', boxShadow: '0 0 8px #e94560' }}
            />
            <div
              className="absolute inset-0 rounded-full animate-ping"
              style={{ background: '#e94560', opacity: 0.4 }}
            />
          </div>
          <p className="text-sm text-white/80">
            Осталось промокодов:{' '}
            <span
              className="font-bold tabular-nums transition-all duration-300"
              style={{
                color: promoFlash ? '#ff6b35' : (promoCount <= 10 ? '#e94560' : '#ffffff'),
                transform: promoFlash ? 'scale(1.2)' : 'scale(1)',
                display: 'inline-block',
                textShadow: promoFlash ? '0 0 12px #ff6b35' : 'none',
              }}
            >
              {promoCount}
            </span>
          </p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {tasks.map((t, i) => {
            const isDone = completed.has(t.id)
            const isCurrent = i === currentIndex
            return (
              <div key={t.id} className="flex items-center gap-2">
                <div className="relative flex items-center justify-center transition-all duration-500"
                  style={{ width: isCurrent ? 42 : 34, height: isCurrent ? 42 : 34 }}
                >
                  {isCurrent && (
                    <div className="absolute inset-0 rounded-full animate-pulse opacity-40" style={{ background: task.button_color }} />
                  )}
                  <div
                    className="rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500 relative z-10"
                    style={{
                      width: isCurrent ? 42 : 34,
                      height: isCurrent ? 42 : 34,
                      background: isDone
                        ? 'linear-gradient(135deg, #22c55e, #16a34a)'
                        : isCurrent
                          ? `linear-gradient(135deg, ${task.button_color}, ${task.button_color}cc)`
                          : 'rgba(255,255,255,0.05)',
                      border: !isDone && !isCurrent ? '2px solid rgba(255,255,255,0.1)' : 'none',
                      color: isDone || isCurrent ? 'white' : '#8892a0',
                      boxShadow: isCurrent ? `0 0 20px ${task.button_color}60` : 'none',
                    }}
                  >
                    {isDone ? <CheckCircle className="w-4 h-4" /> : i + 1}
                  </div>
                </div>
                {i < tasks.length - 1 && (
                  <div className="h-px w-8 sm:w-12 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: isDone ? '100%' : '0%',
                        background: 'linear-gradient(90deg, #22c55e, #22c55e)',
                      }}
                    />
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Progress bar */}
        <div className="h-1.5 rounded-full overflow-hidden mb-1" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${task.button_color}, #ff6b35)` }}
          />
        </div>
        <div className="flex justify-between text-xs text-[#8892a0]/60 mb-6">
          <span>Прогресс</span>
          <span>{completed.size} из {tasks.length} выполнено</span>
        </div>
      </div>

      {/* Task card */}
      <div className="relative z-10 flex-1 flex items-start justify-center px-4 pb-10">
        <div className="w-full max-w-lg" style={cardStyle}>
          {/* Glass card */}
          <div
            className="rounded-3xl overflow-hidden"
            style={{
              background: 'linear-gradient(160deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)',
              border: '1px solid rgba(255,255,255,0.08)',
              backdropFilter: 'blur(20px)',
              boxShadow: `0 32px 64px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04)`,
            }}
          >
            {/* Top accent line */}
            <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, transparent, ${task.button_color}, transparent)` }} />

            {/* Badge */}
            {task.badge_text && (
              <div className="px-6 pt-5">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold text-white"
                  style={{ background: `${task.button_color}30`, border: `1px solid ${task.button_color}60`, color: task.button_color }}
                >
                  <Zap className="w-3 h-3" />
                  {task.badge_text}
                </span>
              </div>
            )}

            {/* Image */}
            {task.image_url && (
              <div className="px-6 pt-5">
                <div className="rounded-2xl overflow-hidden flex items-center justify-center h-40 sm:h-52"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  <img
                    src={task.image_url}
                    alt={task.title}
                    className="w-full h-full object-contain p-6"
                    onError={(e) => { (e.target as HTMLImageElement).parentElement!.style.display = 'none' }}
                  />
                </div>
              </div>
            )}

            {/* Content */}
            <div className="px-6 pt-5 pb-7">
              <h2 className="text-xl sm:text-2xl font-bold text-white mb-3 leading-tight text-balance">
                {task.title}
              </h2>
              <p className="text-[#8892a0] text-sm sm:text-base leading-relaxed mb-7">
                {task.description}
              </p>

              {/* Push status banner */}
              {task.is_push_task && taskDone && (
                <div
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 mb-4"
                  style={pushStatus === 'granted'
                    ? { background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)' }
                    : { background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.3)' }
                  }
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: pushStatus === 'granted' ? 'rgba(34,197,94,0.2)' : 'rgba(168,85,247,0.2)' }}
                  >
                    {pushStatus === 'granted'
                      ? <CheckCircle className="w-4 h-4 text-green-400" />
                      : <Bell className="w-4 h-4 text-purple-400" />
                    }
                  </div>
                  <div>
                    <p className="font-semibold text-sm" style={{ color: pushStatus === 'granted' ? '#4ade80' : '#c084fc' }}>
                      {pushStatus === 'granted' ? 'Уведомления включены!' : 'Уведомления отключены'}
                    </p>
                    <p className="text-xs opacity-70" style={{ color: pushStatus === 'granted' ? '#4ade80' : '#c084fc' }}>
                      {pushStatus === 'granted'
                        ? 'Ты первым узнаешь о новых промокодах'
                        : 'Можешь продолжить без уведомлений'}
                    </p>
                  </div>
                </div>
              )}

              {/* Success flash (non-push tasks) */}
              {showSuccess && !task.is_push_task && (
                <div
                  className="flex items-center gap-3 rounded-2xl px-4 py-3 mb-4"
                  style={{ background: 'rgba(34, 197, 94, 0.12)', border: '1px solid rgba(34, 197, 94, 0.3)' }}
                >
                  <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-4 h-4 text-green-400" />
                  </div>
                  <div>
                    <p className="text-green-400 font-semibold text-sm">Отлично!</p>
                    <p className="text-green-400/70 text-xs">Теперь нажми «Следующее задание»</p>
                  </div>
                </div>
              )}

              {/* Main action button */}
              {!taskDone ? (
                <button
                  onClick={handleTaskButton}
                  disabled={pushStatus === 'requesting'}
                  className="w-full py-4 rounded-2xl font-bold text-white text-base sm:text-lg flex items-center justify-center gap-2.5 active:scale-95 transition-all duration-200 relative overflow-hidden group disabled:opacity-70 disabled:cursor-not-allowed"
                  style={{
                    background: `linear-gradient(135deg, ${task.button_color}, ${task.button_color}bb)`,
                    boxShadow: `0 12px 30px ${task.button_color}40`,
                  }}
                >
                  <span className="relative z-10 flex items-center gap-2">
                    {pushStatus === 'requesting' ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Запрашиваем разрешение...
                      </>
                    ) : (
                      <>
                        {task.is_push_task && <Bell className="w-5 h-5" />}
                        {task.button_text}
                        {!task.is_push_task && <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />}
                      </>
                    )}
                  </span>
                  <div className="absolute inset-0 opacity-0 group-active:opacity-100 transition-opacity" style={{ background: 'rgba(255,255,255,0.1)' }} />
                </button>
              ) : (
                <div className="space-y-3">
                  {/* Timer block */}
                  {task.timer_enabled && !timerReady && timerLeft !== null && (
                    <div
                      className="rounded-2xl p-4 text-center"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                    >
                      <p className="text-[#8892a0] text-xs mb-3">
                        Подождите, проверяем подписку...
                      </p>
                      {/* Circular timer */}
                      <div className="relative w-20 h-20 mx-auto mb-3">
                        <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                          <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6" />
                          <circle
                            cx="40" cy="40" r="34"
                            fill="none"
                            stroke={task.button_color}
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={`${2 * Math.PI * 34}`}
                            strokeDashoffset={`${2 * Math.PI * 34 * (1 - timerLeft / task.timer_seconds)}`}
                            style={{ transition: 'stroke-dashoffset 1s linear' }}
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="text-2xl font-bold text-white tabular-nums">{timerLeft}</span>
                        </div>
                      </div>
                      <p className="text-[#8892a0]/60 text-xs">секунд осталось</p>
                    </div>
                  )}

                  {/* Next button — disabled until timer done */}
                  <button
                    onClick={timerReady ? handleNext : undefined}
                    disabled={!timerReady}
                    className="w-full py-4 rounded-2xl font-bold text-white text-base sm:text-lg flex items-center justify-center gap-2.5 transition-all duration-300 relative overflow-hidden group"
                    style={timerReady ? {
                      background: 'linear-gradient(135deg, #22c55e, #16a34a)',
                      boxShadow: '0 12px 30px rgba(34,197,94,0.35)',
                      cursor: 'pointer',
                    } : {
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      cursor: 'not-allowed',
                      opacity: 0.5,
                    }}
                  >
                    <CheckCircle className="w-5 h-5" />
                    {currentIndex + 1 >= tasks.length ? 'Забрать промокод' : 'Следующее задание'}
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                  {!timerReady && task.timer_enabled && (
                    <p className="text-center text-[#8892a0]/50 text-xs">
                      Кнопка появится после окончания таймера
                    </p>
                  )}
                  {timerReady && (
                    <p className="text-center text-[#8892a0]/60 text-xs">
                      Уже выполнено? Нажми чтобы продолжить
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Hint */}
          <p className="text-center text-[#8892a0]/40 text-xs mt-4">
            {currentIndex + 1} / {tasks.length} заданий
          </p>
        </div>
      </div>

      <style jsx global>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        @keyframes pulse { 0%, 100% { opacity: 0.4; transform: scale(1); } 50% { opacity: 0.7; transform: scale(1.08); } }
        .animate-pulse { animation: pulse 2s ease-in-out infinite; }
        @keyframes ping { 0% { transform: scale(1); opacity: 0.6; } 100% { transform: scale(1.8); opacity: 0; } }
        .animate-ping { animation: ping 1.6s ease-out infinite; }
      `}</style>
    </div>
  )
}
