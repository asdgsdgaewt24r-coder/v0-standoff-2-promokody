'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Zap, Target, Users, AlertCircle } from 'lucide-react'

const Particle = ({ delay }: { delay: number }) => (
  <div
    className="absolute w-1 h-1 bg-orange-400 rounded-full opacity-50"
    style={{
      animation: `float 20s infinite`,
      animationDelay: `${delay}s`,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
    }}
  />
)

export default function LandingPromo() {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) {
    return <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 overflow-hidden">
      <style>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0) rotate(0deg); opacity: 0; }
          10% { opacity: 0.5; }
          50% { transform: translate(100px, -100px) rotate(180deg); opacity: 0.8; }
          90% { opacity: 0.5; }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(255, 107, 53, 0.5); }
          50% { box-shadow: 0 0 40px rgba(255, 107, 53, 0.8); }
        }
        @keyframes bounce-soft {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        .bounce-soft {
          animation: bounce-soft 3s ease-in-out infinite;
        }
      `}</style>

      {/* Floating particles */}
      <div className="fixed inset-0 pointer-events-none">
        {[...Array(30)].map((_, i) => (
          <Particle key={i} delay={i * 0.5} />
        ))}
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-slate-700/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center font-bold text-white">
              S2
            </div>
            <span className="text-xl font-bold text-white">Standoff 2</span>
          </div>
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-slate-400 hover:text-white transition">
              Функции
            </a>
            <a href="#codes" className="text-slate-400 hover:text-white transition">
              Коды
            </a>
            <a href="#stats" className="text-slate-400 hover:text-white transition">
              Статистика
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight">
                Экслюзивные
                <br />
                <span className="bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
                  промокоды
                </span>
              </h1>
              <p className="text-xl text-slate-300 max-w-lg">
                Получай награды, скины и предметы каждый день. Активируй промокоды прямо сейчас!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="/go"
                className="pulse-glow inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-orange-500/50 transition group"
              >
                Получить код
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition" />
              </a>
              <button className="px-8 py-4 bg-slate-800/80 text-white font-semibold rounded-lg border border-slate-600 hover:border-orange-500/50 hover:bg-slate-700/80 transition">
                Узнать больше
              </button>
            </div>

            <div className="flex items-center space-x-6 pt-8">
              <div className="space-y-1">
                <p className="text-3xl font-bold text-white">50K+</p>
                <p className="text-slate-400">активных игроков</p>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-bold text-white">100+</p>
                <p className="text-slate-400">актуальных кодов</p>
              </div>
            </div>
          </div>

          <div className="relative h-96 hidden lg:block">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/20 to-orange-600/20 rounded-2xl blur-3xl" />
            <div className="absolute inset-0 border border-orange-500/20 rounded-2xl" />
            <div className="absolute inset-4 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl border border-slate-700/50 flex items-center justify-center">
              <div className="text-center">
                <Zap className="w-20 h-20 text-orange-400 mx-auto mb-4" />
                <p className="text-slate-300">Готов получить награды?</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-white mb-12 text-center">Почему выбирают нас?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Zap,
              title: 'Актуальные коды',
              desc: 'Проверяем каждый код перед публикацией',
            },
            {
              icon: Target,
              title: 'Быстрая активация',
              desc: 'Активируй коды за 30 секунд',
            },
            {
              icon: Users,
              title: 'Для всех уровней',
              desc: 'Коды подходят новичкам и опытным',
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="group p-8 bg-slate-800/50 border border-slate-700/50 rounded-xl hover:border-orange-500/50 hover:bg-slate-800/80 transition"
            >
              <feature.icon className="w-12 h-12 text-orange-400 mb-4 group-hover:scale-110 transition" />
              <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-slate-400">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Latest Codes Section */}
      <section id="codes" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-white mb-12 text-center">Свежие коды на этой неделе</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            'WEEKEND2024',
            'NEWPLAYER100',
            'PROMO500',
            'WEEKLY50K',
            'LEVEL99',
            'VETERANS',
          ].map((code, i) => (
            <div
              key={i}
              className="group p-6 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50 rounded-lg hover:border-orange-500/50 transition"
            >
              <p className="text-slate-400 text-sm mb-2">Промокод</p>
              <code className="text-2xl font-mono font-bold text-orange-400 group-hover:text-orange-300 transition break-all">
                {code}
              </code>
              <p className="text-slate-400 text-sm mt-4">Активен до конца недели</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section id="stats" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { value: '50K+', label: 'Активных игроков' },
            { value: '100+', label: 'Рабочих кодов' },
            { value: '500K+', label: 'Активаций' },
            { value: '24/7', label: 'Поддержка' },
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <p className="text-3xl md:text-4xl font-bold text-orange-400 mb-2">{stat.value}</p>
              <p className="text-slate-400">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="bg-gradient-to-r from-orange-500/10 to-orange-600/10 border border-orange-500/20 rounded-2xl p-12">
          <h2 className="text-4xl font-bold text-white mb-4">Не упусти шанс!</h2>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Новые коды добавляются каждый день. Подпишись на уведомления и никогда не пропусти выгодное предложение.
          </p>
          <a
            href="/go"
            className="bounce-soft inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-orange-500/50 transition"
          >
            Активировать код сейчас
            <ArrowRight className="ml-2 w-5 h-5" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-700/50 backdrop-blur-sm mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-slate-400">
          <p>© 2024 Standoff 2 Промокоды. Все права защищены.</p>
        </div>
      </footer>
    </div>
  )
}
