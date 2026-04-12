'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Zap, Sparkles, Shield, Users } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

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

export default function LandingKnife() {
  const [isClient, setIsClient] = useState(false)
  const { trackClick } = useAnalytics('knife')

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
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        .bounce-soft {
          animation: bounce-soft 3s ease-in-out infinite;
        }
        .spin-slow {
          animation: spin-slow 8s linear infinite;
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
              🔪
            </div>
            <span className="text-xl font-bold text-white">Нож S2</span>
          </div>
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#features" className="text-slate-400 hover:text-white transition">
              Особенности
            </a>
            <a href="#rewards" className="text-slate-400 hover:text-white transition">
              Награды
            </a>
            <a href="#faq" className="text-slate-400 hover:text-white transition">
              Вопросы
            </a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-block px-4 py-2 bg-orange-500/20 border border-orange-500/30 rounded-full">
                <p className="text-orange-400 font-semibold text-sm">🎁 Эксклюзивное предложение</p>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-white leading-tight">
                Получи
                <br />
                <span className="bg-gradient-to-r from-orange-400 via-red-400 to-orange-600 bg-clip-text text-transparent">
                  премиум нож
                </span>
              </h1>
              <p className="text-xl text-slate-300 max-w-lg">
                Разблокируй эксклюзивный промокод на боевой нож в Standoff 2. Ограниченное предложение только для смелых!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="/go"
                onClick={trackClick}
                className="pulse-glow inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-orange-500/50 transition group"
              >
                Получить премиум нож
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition" />
              </a>
              <button className="px-8 py-4 bg-slate-800/80 text-white font-semibold rounded-lg border border-slate-600 hover:border-orange-500/50 hover:bg-slate-700/80 transition">
                Условия использования
              </button>
            </div>

            <div className="flex items-center space-x-4 pt-8 text-sm text-slate-400">
              <Shield className="w-5 h-5 text-green-400" />
              <span>Проверено и подтверждено</span>
              <span>•</span>
              <Zap className="w-5 h-5 text-orange-400" />
              <span>Активируй за 60 секунд</span>
            </div>
          </div>

          <div className="relative h-96 hidden lg:flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/30 to-red-600/30 rounded-2xl blur-3xl" />
            <div className="absolute inset-0 border border-orange-500/30 rounded-2xl spin-slow" />
            <div className="relative z-10 text-center">
              <div className="text-9xl mb-4 animate-pulse">🔪</div>
              <p className="text-slate-300 font-semibold">Премиум боевой нож</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-white mb-12 text-center">Почему это лучший выбор?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              icon: Sparkles,
              title: 'Премиум качество',
              desc: 'Редкий скин, который есть не у всех',
            },
            {
              icon: Zap,
              title: 'Мгновенная активация',
              desc: 'Используй нож прямо после активации',
            },
            {
              icon: Shield,
              title: '100% безопасно',
              desc: 'Официальный промокод от разработчиков',
            },
          ].map((feature, i) => (
            <div
              key={i}
              className="group p-8 bg-slate-800/50 border border-slate-700/50 rounded-xl hover:border-orange-500/50 hover:bg-slate-800/80 transition hover:scale-105"
            >
              <feature.icon className="w-12 h-12 text-orange-400 mb-4 group-hover:scale-120 transition" />
              <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-slate-400">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Rewards Section */}
      <section id="rewards" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-white mb-12 text-center">Что ты получишь?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            {
              title: '🔪 Боевой нож',
              desc: 'Эксклюзивный скин для ближнего боя',
              color: 'from-orange-500',
            },
            {
              title: '⭐ Статус игрока',
              desc: 'Специальный значок в профиле',
              color: 'from-yellow-500',
            },
            {
              title: '🎁 Бонусные кристаллы',
              desc: '500 крист для шмоток в игре',
              color: 'from-purple-500',
            },
            {
              title: '🏆 Достижение',
              desc: 'Заблокируй уникальное достижение',
              color: 'from-red-500',
            },
          ].map((reward, i) => (
            <div
              key={i}
              className={`p-8 bg-gradient-to-br ${reward.color} to-transparent bg-opacity-10 border border-slate-700/50 rounded-xl hover:border-orange-500/50 transition`}
            >
              <p className="text-2xl mb-2">{reward.title.split(' ')[0]}</p>
              <h3 className="text-xl font-bold text-white mb-2">{reward.title.split(' ').slice(1).join(' ')}</h3>
              <p className="text-slate-300">{reward.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-4xl font-bold text-white mb-12 text-center">Как это работает?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: '1', title: 'Получи код', desc: 'Нажми кнопку ниже' },
            { step: '2', title: 'Активируй', desc: 'Введи код в игре' },
            { step: '3', title: 'Наслаждайся', desc: 'Используй свой нож' },
          ].map((item, i) => (
            <div key={i} className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-full flex items-center justify-center text-3xl font-bold text-white mx-auto mb-4">
                {item.step}
              </div>
              <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
              <p className="text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { value: '10K+', label: 'Успешных активаций' },
            { value: '98%', label: 'Довольных игроков' },
            { value: '⚡', label: 'Мгновенно' },
            { value: '🔐', label: 'Защищено' },
          ].map((stat, i) => (
            <div key={i}>
              <p className="text-3xl md:text-4xl font-bold text-orange-400 mb-2">{stat.value}</p>
              <p className="text-slate-400 text-sm">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="bg-gradient-to-r from-orange-500/20 via-red-500/20 to-orange-600/20 border border-orange-500/40 rounded-2xl p-12">
          <Sparkles className="w-16 h-16 text-orange-400 mx-auto mb-4" />
          <h2 className="text-4xl font-bold text-white mb-4">Получи свой нож сейчас!</h2>
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Предложение ограничено. Активируй промокод до того как он закончится.
          </p>
          <a
            href="/go"
            className="bounce-soft inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold rounded-lg hover:shadow-lg hover:shadow-orange-500/50 transition"
          >
            Активировать премиум нож
            <ArrowRight className="ml-2 w-5 h-5" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-700/50 backdrop-blur-sm mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-slate-400">
          <p>© 2024 Standoff 2 Премиум Предложения. Все права защищены.</p>
        </div>
      </footer>
    </div>
  )
}
