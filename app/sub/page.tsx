'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { CheckCircle, ChevronRight, Loader2 } from 'lucide-react'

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
}

export default function SubPage() {
  const router = useRouter()
  const [tasks, setTasks] = useState<SubTask[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [completed, setCompleted] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [taskDone, setTaskDone] = useState(false)
  const [animating, setAnimating] = useState(false)
  const [allDone, setAllDone] = useState(false)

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

  const handleTaskButton = () => {
    const task = tasks[currentIndex]
    window.open(task.button_url, '_blank', 'noopener,noreferrer')
    setTaskDone(true)
  }

  const handleNext = () => {
    const task = tasks[currentIndex]
    const newCompleted = new Set(completed)
    newCompleted.add(task.id)
    setCompleted(newCompleted)
    setTaskDone(false)
    setAnimating(true)

    setTimeout(() => {
      if (currentIndex + 1 >= tasks.length) {
        setAllDone(true)
      } else {
        setCurrentIndex(currentIndex + 1)
      }
      setAnimating(false)
    }, 350)
  }

  const progress = tasks.length > 0 ? (completed.size / tasks.length) * 100 : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-[#ff6b35] animate-spin" />
      </div>
    )
  }

  if (allDone) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center px-4">
        <div className="text-center max-w-sm mx-auto">
          <div className="w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500 flex items-center justify-center mx-auto mb-6 animate-bounce">
            <CheckCircle className="w-12 h-12 text-green-400" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-3">Все задания выполнены!</h1>
          <p className="text-[#8892a0] mb-8">Отлично! Ты выполнил все задания. Сейчас получишь свой промокод.</p>
          <button
            onClick={() => router.push('/go')}
            className="w-full py-4 rounded-xl font-bold text-white text-lg"
            style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}
          >
            Получить промокод
          </button>
        </div>
        <style jsx>{`
          @keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
          .animate-bounce { animation: bounce 1.4s ease-in-out infinite; }
        `}</style>
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="min-h-screen bg-[#0a0e27] flex items-center justify-center px-4">
        <div className="text-center text-[#8892a0]">
          <p>Заданий пока нет. Зайди позже.</p>
        </div>
      </div>
    )
  }

  const task = tasks[currentIndex]

  return (
    <div className="min-h-screen bg-[#0a0e27] flex flex-col">
      {/* Header */}
      <div className="px-4 pt-8 pb-4 max-w-lg mx-auto w-full">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-[#8892a0]">Прогресс</span>
          <span className="text-sm font-bold text-[#ff6b35]">{completed.size} / {tasks.length}</span>
        </div>

        {/* Progress bar */}
        <div className="h-2 bg-[#16213e] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #ff6b35, #e94560)' }}
          />
        </div>

        {/* Step dots */}
        <div className="flex items-center justify-center gap-3 mt-4">
          {tasks.map((t, i) => (
            <div key={t.id} className="flex items-center gap-3">
              <div
                className="flex items-center justify-center rounded-full font-bold text-sm transition-all duration-300"
                style={{
                  width: i === currentIndex ? '36px' : '28px',
                  height: i === currentIndex ? '36px' : '28px',
                  background: completed.has(t.id)
                    ? '#22c55e'
                    : i === currentIndex
                      ? 'linear-gradient(135deg, #ff6b35, #e94560)'
                      : '#16213e',
                  border: i === currentIndex ? 'none' : '2px solid #2a3f5f',
                  color: completed.has(t.id) || i === currentIndex ? 'white' : '#8892a0',
                }}
              >
                {completed.has(t.id) ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              {i < tasks.length - 1 && (
                <div
                  className="h-0.5 w-8 rounded-full transition-all duration-500"
                  style={{ background: completed.has(t.id) ? '#22c55e' : '#2a3f5f' }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Task Card */}
      <div className="flex-1 flex items-start justify-center px-4 pb-8">
        <div
          className="w-full max-w-lg rounded-2xl overflow-hidden border border-[#2a3f5f] bg-[#16213e] transition-all duration-350"
          style={{ opacity: animating ? 0 : 1, transform: animating ? 'translateY(20px)' : 'translateY(0)' }}
        >
          {/* Badge */}
          {task.badge_text && (
            <div className="px-6 pt-5">
              <span
                className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #ff6b35, #e94560)' }}
              >
                {task.badge_text}
              </span>
            </div>
          )}

          {/* Image */}
          {task.image_url && (
            <div className="px-6 pt-4">
              <div className="rounded-xl overflow-hidden bg-[#0f3460] h-44 sm:h-56 flex items-center justify-center">
                <img
                  src={task.image_url}
                  alt={task.title}
                  className="w-full h-full object-contain p-4"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
              </div>
            </div>
          )}

          {/* Content */}
          <div className="px-6 pt-5 pb-6">
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-3 text-balance leading-tight">
              {task.title}
            </h2>
            <p className="text-[#8892a0] text-sm sm:text-base leading-relaxed mb-6">
              {task.description}
            </p>

            {/* Action button */}
            {!taskDone ? (
              <button
                onClick={handleTaskButton}
                className="w-full py-4 rounded-xl font-bold text-white text-base sm:text-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
                style={{ background: `linear-gradient(135deg, ${task.button_color}, ${task.button_color}dd)` }}
              >
                {task.button_text}
                <ChevronRight className="w-5 h-5" />
              </button>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-green-400 text-sm font-medium justify-center py-2">
                  <CheckCircle className="w-4 h-4" />
                  Задание выполнено!
                </div>
                <button
                  onClick={handleNext}
                  className="w-full py-4 rounded-xl font-bold text-white text-base sm:text-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
                  style={{ background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
                >
                  {currentIndex + 1 >= tasks.length ? 'Получить промокод' : 'Следующее задание'}
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
