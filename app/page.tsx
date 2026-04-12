'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ChevronRight, Zap } from 'lucide-react'

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isSubscribed, setIsSubscribed] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const particles: Array<{
      x: number
      y: number
      vx: number
      vy: number
      life: number
      size: number
    }> = []

    const createParticle = () => {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 2,
        vy: (Math.random() - 0.5) * 2,
        life: 1,
        size: Math.random() * 2 + 1,
      })
    }

    // Create initial particles
    for (let i = 0; i < 50; i++) {
      createParticle()
    }

    const animate = () => {
      ctx.fillStyle = 'rgba(10, 14, 39, 0.1)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]

        p.x += p.vx
        p.y += p.vy
        p.life -= 0.005

        if (p.life <= 0) {
          particles.splice(i, 1)
          if (Math.random() > 0.5) createParticle()
          continue
        }

        ctx.fillStyle = `rgba(255, 107, 53, ${p.life * 0.5})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()
      }

      requestAnimationFrame(animate)
    }

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    window.addEventListener('resize', handleResize)
    animate()

    return () => window.removeEventListener('resize', handleResize)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0e27] via-[#16213e] to-[#0a0e27] text-white overflow-hidden">
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none opacity-40"
      />

      {/* Header */}
      <header className="relative z-10 border-b border-[#2a3f5f] bg-[#0a0e27]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-[#ff6b35] to-[#e94560] rounded-lg flex items-center justify-center font-bold text-lg">
              S2
            </div>
            <span className="text-xl font-bold">Standoff 2 Коды</span>
          </div>
          <Link
            href="/admin"
            className="text-sm text-[#8892a0] hover:text-[#ff6b35] transition-colors"
          >
            Админка
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 py-20">
        {/* Hero Section */}
        <div className="text-center mb-20 animate-fade-in">
          <div className="inline-block mb-6 px-4 py-2 rounded-full bg-[#16213e] border border-[#ff6b35]/30">
            <span className="text-[#ff6b35] text-sm font-semibold flex items-center gap-2">
              <Zap size={16} />
              Эксклюзивные промокоды
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-[#ff6b35] via-white to-[#ff6b35] leading-tight">
            Прокачай свою игру
          </h1>

          <p className="text-xl text-[#8892a0] max-w-2xl mx-auto mb-12">
            Получи эксклюзивные промокоды для Standoff 2. Активируй награды, открывай предметы и доминируй на поле боя.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <a
              href="https://t.me/standoff2codes"
              target="_blank"
              rel="noopener noreferrer"
              className="group px-8 py-4 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded-lg font-bold text-white hover:shadow-lg hover:shadow-[#ff6b35]/50 transition-all duration-300 transform hover:scale-105 inline-flex items-center gap-2"
            >
              Перейти в Telegram
              <ChevronRight
                size={20}
                className="group-hover:translate-x-1 transition-transform"
              />
            </a>
            <button
              onClick={() => setIsSubscribed(true)}
              className="px-8 py-4 border-2 border-[#ff6b35] text-[#ff6b35] rounded-lg font-bold hover:bg-[#ff6b35]/10 transition-all duration-300"
            >
              Подписаться на обновления
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto">
            {[
              { label: 'Активных игроков', value: '50K+' },
              { label: 'Кодов раздано', value: '1K+' },
              { label: 'Наград получено', value: '100K+' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="p-4 rounded-lg bg-[#16213e] border border-[#2a3f5f] hover:border-[#ff6b35] transition-colors"
              >
                <div className="text-2xl font-bold text-[#ff6b35]">
                  {stat.value}
                </div>
                <div className="text-sm text-[#8892a0]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-20">
          {[
            {
              title: 'Свежие коды каждый день',
              description: 'Новые промокоды публикуются ежедневно. Не упусти возможность получить награды.',
              icon: '⚡',
            },
            {
              title: 'Простая активация',
              description: 'Просто скопируй код. Следуй нашей инструкции для мгновенной активации.',
              icon: '🎯',
            },
            {
              title: 'Сообщество игроков',
              description: 'Присоединяйся к тысячам игроков, которые делятся кодами и обсуждают стратегии.',
              icon: '👥',
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="group p-6 rounded-lg bg-[#16213e] border border-[#2a3f5f] hover:border-[#ff6b35] hover:shadow-lg hover:shadow-[#ff6b35]/20 transition-all duration-300 transform hover:-translate-y-2"
            >
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold mb-2 group-hover:text-[#ff6b35] transition-colors">
                {feature.title}
              </h3>
              <p className="text-[#8892a0]">{feature.description}</p>
            </div>
          ))}
        </div>

        {/* Latest Codes Section */}
        <div className="bg-[#16213e] border border-[#2a3f5f] rounded-lg p-8 mb-20">
          <h2 className="text-2xl font-bold mb-6">Последние коды</h2>
          <div className="grid gap-4">
            {[
              { code: 'STANDOFF2024', reward: 'Бесплатное оружие', active: true },
              { code: 'GAMEON2024', reward: 'Премиум пропуск', active: true },
              { code: 'LUCKY2024', reward: 'Специальные кейсы', active: true },
            ].map((item) => (
              <div
                key={item.code}
                className="flex items-center justify-between p-4 bg-[#0f3460] rounded-lg border border-[#2a3f5f] hover:border-[#ff6b35] transition-colors"
              >
                <div>
                  <div className="font-mono font-bold text-[#ff6b35]">
                    {item.code}
                  </div>
                  <div className="text-sm text-[#8892a0]">{item.reward}</div>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(item.code)
                    alert('Код скопирован!')
                  }}
                  className="px-4 py-2 bg-[#ff6b35] text-white rounded font-semibold hover:bg-[#e94560] transition-colors"
                >
                  Копировать
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">
            Будь в курсе новых кодов
          </h2>
          <p className="text-[#8892a0] mb-8 max-w-xl mx-auto">
            Присоединяйся к нашему сообществу в Telegram, чтобы получать мгновенные уведомления о новых кодах и эксклюзивных наградах.
          </p>
          <a
            href="https://t.me/standoff2codes"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#ff6b35] to-[#e94560] rounded-lg font-bold text-white hover:shadow-lg hover:shadow-[#ff6b35]/50 transition-all duration-300 transform hover:scale-105"
          >
            Присоединиться
            <ChevronRight size={20} />
          </a>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[#2a3f5f] bg-[#0a0e27]/80 mt-20 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-[#8892a0] text-sm">
          <p>
            © 2024 Standoff 2 Коды. Не связан с Axlebolt. Все права защищены.
          </p>
        </div>
      </footer>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
      `}</style>
    </div>
  )
}
