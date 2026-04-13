'use client'

import { useEffect, useState } from 'react'
import { ArrowRight, Zap, Sparkles, Shield } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

export default function LandingKnife() {
  const [isClient, setIsClient] = useState(false)
  const { trackClick } = useAnalytics('knife')

  useEffect(() => {
    setIsClient(true)
  }, [])

  if (!isClient) {
    return <div className="min-h-screen bg-[#0a0e1a]" />
  }

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-white overflow-x-hidden">
      <style>{`
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(249,115,22,0.4); }
          50% { box-shadow: 0 0 40px rgba(249,115,22,0.8), 0 0 60px rgba(249,115,22,0.3); }
        }
        @keyframes float-up {
          0% { opacity: 0; transform: translateY(30px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes badge-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .pulse-glow { animation: pulse-glow 2s ease-in-out infinite; }
        .float-up { animation: float-up 0.6s ease-out forwards; }
        .badge-pulse { animation: badge-pulse 2s ease-in-out infinite; }
      `}</style>

      {/* Header */}
      <header className="border-b border-slate-800 bg-[#0a0e1a]/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-red-600 rounded-lg flex items-center justify-center font-bold text-white text-sm">
              S2
            </div>
            <span className="font-bold text-white text-sm sm:text-base">Standoff 2 Коды</span>
          </div>
          <div className="badge-pulse px-3 py-1 bg-red-500/20 border border-red-500/40 rounded-full text-red-400 text-xs font-semibold">
            Ограничено
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 sm:pt-16 pb-12 sm:pb-20">
        <div className="text-center max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-orange-500/10 border border-orange-500/20 rounded-full mb-6">
            <Sparkles className="w-3.5 h-3.5 text-orange-400" />
            <span className="text-orange-400 font-medium text-xs sm:text-sm">Эксклюзивное предложение</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-5 text-balance">
            Получи
            {' '}
            <span className="bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
              премиум нож
            </span>
            {' '}
            в Standoff&nbsp;2
          </h1>

          <p className="text-slate-300 text-base sm:text-lg leading-relaxed mb-8 text-pretty">
            Разблокируй эксклюзивный промокод на боевой нож. Активируй прямо сейчас — коды ограничены.
          </p>

          <a
            href="/sub"
            onClick={() => trackClick()}
            className="pulse-glow inline-flex items-center justify-center gap-2 px-7 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold rounded-xl text-base sm:text-lg transition active:scale-95 w-full sm:w-auto"
          >
            Получить премиум нож
            <ArrowRight className="w-5 h-5" />
          </a>

          <p className="text-slate-500 text-xs mt-4">
            Нажимая кнопку, вы соглашаетесь с условиями использования
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-slate-800 bg-[#0d1120]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { value: '10 000+', label: 'Активаций' },
              { value: '98%', label: 'Довольных' },
              { value: '60 сек', label: 'До получения' },
            ].map((s, i) => (
              <div key={i}>
                <p className="text-xl sm:text-3xl font-bold text-orange-400">{s.value}</p>
                <p className="text-slate-400 text-xs sm:text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12 text-balance">
          Почему выбирают нас
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          {[
            { icon: Sparkles, title: 'Редкий скин', desc: 'Нож, которого нет у большинства игроков' },
            { icon: Zap, title: 'Мгновенно', desc: 'Активируй код и играй прямо сейчас' },
            { icon: Shield, title: 'Безопасно', desc: 'Официальный промокод от разработчиков' },
          ].map((f, i) => (
            <div
              key={i}
              className="p-5 sm:p-6 bg-[#141828] border border-slate-700/50 rounded-xl hover:border-orange-500/40 transition"
            >
              <div className="w-10 h-10 bg-orange-500/10 border border-orange-500/20 rounded-lg flex items-center justify-center mb-4">
                <f.icon className="w-5 h-5 text-orange-400" />
              </div>
              <h3 className="font-semibold text-white mb-1.5">{f.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Steps */}
      <section className="bg-[#0d1120] py-12 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-center mb-8 sm:mb-12">
            Как получить нож
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { step: '1', title: 'Нажми кнопку', desc: 'Получи уникальный промокод' },
              { step: '2', title: 'Активируй в игре', desc: 'Введи код в разделе промокодов' },
              { step: '3', title: 'Наслаждайся', desc: 'Нож появится в твоём инвентаре' },
            ].map((item, i) => (
              <div key={i} className="flex sm:flex-col items-start sm:items-center gap-4 sm:text-center">
                <div className="w-11 h-11 flex-shrink-0 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center text-lg font-extrabold">
                  {item.step}
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-0.5">{item.title}</h3>
                  <p className="text-slate-400 text-sm">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20">
        <div className="bg-gradient-to-r from-orange-500/10 to-red-600/10 border border-orange-500/30 rounded-2xl p-8 sm:p-12 text-center">
          <h2 className="text-2xl sm:text-4xl font-bold mb-3 text-balance">
            Получи свой нож сейчас!
          </h2>
          <p className="text-slate-300 mb-8 text-sm sm:text-base text-pretty max-w-lg mx-auto">
            Предложение ограничено. Не упусти шанс получить эксклюзивный скин.
          </p>
          <a
            href="/sub"
            onClick={() => trackClick()}
            className="pulse-glow inline-flex items-center justify-center gap-2 px-7 py-4 bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold rounded-xl text-base transition active:scale-95 w-full sm:w-auto"
          >
            Активировать нож
            <ArrowRight className="w-5 h-5" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center text-slate-500 text-xs sm:text-sm">
          <p>© 2024 Standoff 2 Коды. Все права защищены.</p>
          <p className="mt-1">Сайт не является официальным ресурсом Axlebolt.</p>
        </div>
      </footer>
    </div>
  )
}
