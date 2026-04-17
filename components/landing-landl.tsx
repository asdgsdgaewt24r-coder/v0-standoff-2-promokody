'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Crosshair, Swords, Users, TrendingUp, Bell, ChevronRight, Zap, Shield, MapPin, Mail } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

export default function LandingLandl() {
  const [agreed, setAgreed] = useState(false)
  const { trackClick } = useAnalytics('landl')

  return (
    <div className="min-h-screen text-white" style={{ background: '#0a0a0a', fontFamily: 'system-ui, sans-serif' }}>

      {/* Top info bar */}
      <div className="text-xs text-center py-2 font-semibold tracking-wide border-b" style={{ background: '#0f0f0f', borderColor: '#1a1a1a', color: '#555' }}>
        Независимый игровой портал Standoff 2 — весь контент в открытом доступе
      </div>

      {/* Header */}
      <header className="sticky top-0 z-50 border-b" style={{ background: 'rgba(10,10,10,0.97)', borderColor: '#1f1f1f', backdropFilter: 'blur(8px)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs tracking-tight" style={{ background: '#e63946', color: '#fff' }}>
              SO2
            </div>
            <div>
              <span className="font-bold text-white text-sm sm:text-base tracking-wide">SO2 Top</span>
              <p className="text-[10px] text-[#444] hidden sm:block leading-none">Игровой портал</p>
            </div>
          </div>
          <a href="/admin" className="text-xs text-[#444] hover:text-white transition-colors">
            Вход
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative py-14 sm:py-20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute h-px w-full" style={{ top: `${i * 20}%`, background: 'linear-gradient(90deg, transparent, #e63946, transparent)' }} />
          ))}
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6 border" style={{ background: 'rgba(230,57,70,0.1)', borderColor: 'rgba(230,57,70,0.3)', color: '#e63946' }}>
            <Shield className="w-3 h-3" />
            Бесплатный доступ — без регистрации
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-none mb-4 text-balance uppercase tracking-tight">
            Прокачай навыки в
            <br />
            <span style={{ color: '#e63946' }}>Standoff&nbsp;2</span>
          </h1>
          <p className="text-[#777] text-base sm:text-lg mb-10 max-w-xl mx-auto text-pretty leading-relaxed">
            Гайды, аналитика оружия, актуальные ивенты и сводные рейтинги — весь нужный контент на одной платформе.
          </p>

          {/* CTA Box */}
          <div className="max-w-md mx-auto rounded-2xl border text-left overflow-hidden" style={{ background: '#111', borderColor: '#1f1f1f' }}>
            <div className="px-5 py-3 border-b flex items-center justify-between" style={{ background: '#0f0f0f', borderColor: '#1f1f1f' }}>
              <span className="text-xs font-semibold text-[#777] uppercase tracking-wider">Получить доступ</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: 'rgba(230,57,70,0.15)', color: '#e63946' }}>Бесплатно</span>
            </div>

            <div className="p-5 sm:p-6">
              <ul className="space-y-2.5 mb-5">
                {[
                  { icon: Crosshair, text: 'Аналитика оружия и коллекций скинов' },
                  { icon: Swords, text: 'Схемы позиций и стратегии карт' },
                  { icon: Bell, text: 'Оповещения о новых событиях' },
                  { icon: TrendingUp, text: 'Турниры и сводные рейтинги' },
                ].map(({ icon: Icon, text }, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(230,57,70,0.12)' }}>
                      <Icon className="w-3.5 h-3.5" style={{ color: '#e63946' }} />
                    </div>
                    <span className="text-[#bbb] text-sm">{text}</span>
                  </li>
                ))}
              </ul>

              <label className="flex items-start gap-2.5 mb-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="w-4 h-4 mt-0.5 flex-shrink-0 accent-[#e63946]"
                />
                <span className="text-xs text-[#555] leading-relaxed">
                  Согласен с{' '}
                  <Link href="/privacy" className="hover:underline" style={{ color: '#e63946' }}>политикой конфиденциальности</Link>
                  {' '}и{' '}
                  <Link href="/terms" className="hover:underline" style={{ color: '#e63946' }}>условиями использования</Link>
                </span>
              </label>

              <a
                href={agreed ? 'https://t.me/new_stend' : '#'}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  if (!agreed) {
                    e.preventDefault()
                    alert('Пожалуйста, примите условия использования')
                  } else {
                    trackClick()
                  }
                }}
                className="w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm transition-all active:scale-95"
                style={{
                  background: agreed ? '#e63946' : '#1a1a1a',
                  color: agreed ? '#fff' : '#444',
                  cursor: agreed ? 'pointer' : 'not-allowed',
                  boxShadow: agreed ? '0 8px 24px rgba(230,57,70,0.3)' : 'none',
                }}
              >
                Открыть канал
                <ChevronRight className="w-4 h-4" />
              </a>

              <p className="text-[10px] text-[#444] text-center mt-3">
                Бесплатный доступ. Регистрация не требуется.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="border-y py-6" style={{ background: '#0f0f0f', borderColor: '#1a1a1a' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            {[
              { val: '38K+', label: 'Участников', icon: Users },
              { val: '1 200+', label: 'Материалов', icon: Swords },
              { val: '4.9', label: 'Рейтинг', icon: TrendingUp },
              { val: '24/7', label: 'Обновления', icon: Zap },
            ].map(({ val, label, icon: Icon }, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <Icon className="w-4 h-4 mb-1" style={{ color: '#e63946' }} />
                <p className="text-2xl sm:text-3xl font-black text-white">{val}</p>
                <p className="text-xs text-[#555]">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 sm:py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-px flex-1" style={{ background: '#1f1f1f' }} />
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-widest text-center">Что внутри</h2>
            <div className="h-px flex-1" style={{ background: '#1f1f1f' }} />
          </div>
          <p className="text-center text-[#555] text-sm mb-10">Контент, который реально помогает выигрывать</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {[
              { icon: Crosshair, title: 'Арсенал и скины', desc: 'Детальные обзоры, сравнительные таблицы и подборки коллекций для каждой единицы снаряжения.', tag: 'Популярно' },
              { icon: Swords, title: 'Стратегии и карты', desc: 'Схемы расстановок, разбор тактик атаки и удержания позиций на актуальных локациях.', tag: 'Ново' },
              { icon: Bell, title: 'События и патчи', desc: 'Все временные активности, сезонные предметы и анонсы обновлений в одном разделе.', tag: 'Горячо' },
              { icon: TrendingUp, title: 'Соревнования и рейтинг', desc: 'Турнирная сетка, таблицы лидеров и свежие новости киберспортивной сцены Standoff 2.', tag: 'Ежедневно' },
            ].map((f, i) => (
              <div key={i} className="flex items-start gap-4 p-5 rounded-xl border" style={{ background: '#111', borderColor: '#1a1a1a' }}>
                <div className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center" style={{ background: 'rgba(230,57,70,0.12)' }}>
                  <f.icon className="w-5 h-5" style={{ color: '#e63946' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-white text-sm">{f.title}</h3>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wide" style={{ background: 'rgba(230,57,70,0.15)', color: '#e63946' }}>{f.tag}</span>
                  </div>
                  <p className="text-[#666] text-xs leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 sm:py-16 border-t" style={{ borderColor: '#1a1a1a', background: '#0d0505' }}>
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
          <Crosshair className="w-10 h-10 mx-auto mb-4" style={{ color: '#e63946' }} />
          <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight mb-3 text-balance">
            Переходи на новый уровень
          </h2>
          <p className="text-[#666] text-sm mb-6 text-pretty">
            Более 38 000 игроков уже на борту. Подключайся — это бесплатно.
          </p>
          <a
            href="https://t.me/new_stend"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold transition-all active:scale-95 w-full sm:w-auto"
            style={{ background: '#e63946', color: '#fff', boxShadow: '0 8px 32px rgba(230,57,70,0.35)' }}
          >
            Открыть канал
            <ChevronRight className="w-5 h-5" />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8" style={{ background: '#080808', borderColor: '#141414' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center font-black text-[10px]" style={{ background: '#e63946', color: '#fff' }}>
                  SO2
                </div>
                <span className="font-bold text-white text-sm">SO2 Top</span>
              </div>
              <p className="text-[#444] text-xs leading-relaxed">
                Информационный портал для игроков Standoff 2. Не является официальным ресурсом Axlebolt.
              </p>
            </div>
            <div>
              <h4 className="text-[#777] font-semibold mb-2 text-xs uppercase tracking-wider">Правовая информация</h4>
              <ul className="space-y-1.5 text-xs text-[#444]">
                <li><Link href="/privacy" className="hover:text-white transition-colors">Политика конфиденциальности</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Условия использования</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[#777] font-semibold mb-2 text-xs uppercase tracking-wider">Контакты</h4>
              <ul className="space-y-1.5 text-xs text-[#444]">
                <li className="flex items-center gap-1.5">
                  <Mail className="w-3 h-3 flex-shrink-0" />
                  <a href="mailto:support@ghrso2sa.org" className="hover:text-white transition-colors">support@ghrso2sa.org</a>
                </li>
                <li className="flex items-center gap-1.5">
                  <MapPin className="w-3 h-3 flex-shrink-0" />
                  <span>ghrso2sa.org</span>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t pt-5 text-center text-[10px] text-[#333]" style={{ borderColor: '#141414' }}>
            <p>© 2024 SO2 Top. Все права защищены.</p>
            <p className="mt-1">Standoff 2 — торговая марка Axlebolt. Сайт не связан с Axlebolt.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
