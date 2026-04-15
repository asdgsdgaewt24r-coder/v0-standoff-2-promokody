'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Crosshair, Swords, Timer, Users, TrendingUp, Bell, ChevronRight, Star, Zap } from 'lucide-react'
import { useAnalytics } from '@/hooks/use-analytics'

function CountdownTimer() {
  const [time, setTime] = useState({ h: 5, m: 59, s: 59 })

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(prev => {
        let { h, m, s } = prev
        s--
        if (s < 0) { s = 59; m-- }
        if (m < 0) { m = 59; h-- }
        if (h < 0) { h = 5; m = 59; s = 59 }
        return { h, m, s }
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="flex items-center gap-2 justify-center">
      {[
        { val: pad(time.h), label: 'ч' },
        { val: pad(time.m), label: 'мин' },
        { val: pad(time.s), label: 'сек' },
      ].map(({ val, label }, i) => (
        <div key={i} className="flex items-end gap-0.5">
          <div className="w-12 h-12 rounded-lg flex items-center justify-center font-mono font-bold text-xl" style={{ background: '#1a0a0a', color: '#e63946', border: '1px solid #3d0f14' }}>
            {val}
          </div>
          <span className="text-[#666] text-xs mb-1">{label}</span>
          {i < 2 && <span className="text-[#e63946] font-bold text-lg mb-1 ml-0.5">:</span>}
        </div>
      ))}
    </div>
  )
}

function PulsingDot() {
  return (
    <span className="relative flex h-2.5 w-2.5">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: '#e63946' }} />
      <span className="relative inline-flex rounded-full h-2.5 w-2.5" style={{ background: '#e63946' }} />
    </span>
  )
}

export default function LandingLandl() {
  const [agreed, setAgreed] = useState(false)
  const { trackClick } = useAnalytics('landl')

  return (
    <div className="min-h-screen text-white" style={{ background: '#0a0a0a', fontFamily: 'system-ui, sans-serif' }}>

      {/* Top bar */}
      <div className="text-xs text-center py-2 font-semibold tracking-wide" style={{ background: '#e63946', color: '#fff' }}>
        Ограниченное предложение — доступ закрывается через:&nbsp;
        <span className="font-mono">05:59:59</span>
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
              <div className="hidden sm:flex items-center gap-1.5 mt-0.5">
                <PulsingDot />
                <span className="text-[10px] text-[#555]">Сейчас онлайн: 2 341</span>
              </div>
            </div>
          </div>
          <a href="/admin" className="text-xs text-[#444] hover:text-white transition-colors">
            Вход
          </a>
        </div>
      </header>

      {/* Hero */}
      <section className="relative py-14 sm:py-20 overflow-hidden">
        {/* BG stripes */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="absolute h-px w-full" style={{ top: `${i * 20}%`, background: 'linear-gradient(90deg, transparent, #e63946, transparent)' }} />
          ))}
        </div>

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
          {/* Live badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6 border" style={{ background: 'rgba(230,57,70,0.1)', borderColor: 'rgba(230,57,70,0.3)', color: '#e63946' }}>
            <PulsingDot />
            LIVE — Обновляется прямо сейчас
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black leading-none mb-4 text-balance uppercase tracking-tight">
            Стань лучшим в
            <br />
            <span style={{ color: '#e63946' }}>Standoff&nbsp;2</span>
          </h1>
          <p className="text-[#777] text-base sm:text-lg mb-4 max-w-xl mx-auto text-pretty leading-relaxed">
            Боевые тактики, информация об оружии и ежедневные обновления для серьёзных игроков.
          </p>

          {/* Countdown */}
          <div className="inline-block mb-8 px-5 py-4 rounded-xl border" style={{ background: '#0f0f0f', borderColor: '#1f1f1f' }}>
            <p className="text-[#555] text-xs mb-2 flex items-center justify-center gap-1.5">
              <Timer className="w-3.5 h-3.5" />
              До закрытия свободного доступа
            </p>
            <CountdownTimer />
          </div>

          {/* CTA Box */}
          <div className="max-w-md mx-auto rounded-2xl border text-left overflow-hidden" style={{ background: '#111', borderColor: '#1f1f1f' }}>
            {/* Box header */}
            <div className="px-5 py-3 border-b flex items-center justify-between" style={{ background: '#0f0f0f', borderColor: '#1f1f1f' }}>
              <span className="text-xs font-semibold text-[#777] uppercase tracking-wider">Быстрый доступ</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded" style={{ background: 'rgba(230,57,70,0.15)', color: '#e63946' }}>Бесплатно</span>
            </div>

            <div className="p-5 sm:p-6">
              <ul className="space-y-2.5 mb-5">
                {[
                  { icon: Crosshair, text: 'Разборы оружия и скинов' },
                  { icon: Swords, text: 'Тактические схемы карт' },
                  { icon: Bell, text: 'Push-уведомления о ивентах' },
                  { icon: TrendingUp, text: 'Рейтинги и турниры' },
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
                href={agreed ? '/go' : '#'}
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
                  boxShadow: agreed ? '0 8px 24px rgba(230,57,70,0.35)' : 'none',
                }}
              >
                Получить доступ
                <ChevronRight className="w-4 h-4" />
              </a>

              <p className="text-[10px] text-[#444] text-center mt-3">
                Без регистрации. Нет скрытых условий.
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
              { val: '4.9', label: 'Рейтинг', icon: Star },
              { val: '24/7', label: 'Активность', icon: Zap },
            ].map(({ val, label, icon: Icon }, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <Icon className="w-4 h-4 mb-1" style={{ color: '#e63946' }} />
                <p className="text-2xl sm:text-3xl font-black" style={{ color: '#fff' }}>{val}</p>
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
            <h2 className="text-xl sm:text-2xl font-black uppercase tracking-widest text-center" style={{ color: '#fff' }}>Что внутри</h2>
            <div className="h-px flex-1" style={{ background: '#1f1f1f' }} />
          </div>
          <p className="text-center text-[#555] text-sm mb-10">Контент, который реально помогает выигрывать</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {[
              {
                icon: Crosshair,
                title: 'Разбор оружия',
                desc: 'Характеристики, сравнения и лучшие скины для каждого ствола.',
                tag: 'Популярно',
              },
              {
                icon: Swords,
                title: 'Тактика и карты',
                desc: 'Схемы позиций, стратегии атаки и обороны на всех картах.',
                tag: 'Ново',
              },
              {
                icon: Bell,
                title: 'Ивенты и коды',
                desc: 'Все временные события, промокоды и ограниченные предметы.',
                tag: 'Горячо',
              },
              {
                icon: TrendingUp,
                title: 'Рейтинги и топ',
                desc: 'Турниры, рейтинг игроков и новости киберспорта по Standoff 2.',
                tag: 'Ежедневно',
              },
            ].map((f, i) => (
              <div key={i} className="flex items-start gap-4 p-5 rounded-xl border transition-colors" style={{ background: '#111', borderColor: '#1a1a1a' }}>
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

      {/* Reviews */}
      <section className="py-10 sm:py-14 border-t" style={{ borderColor: '#1a1a1a' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <h2 className="text-xl sm:text-2xl font-black text-center uppercase tracking-widest mb-8">Отзывы игроков</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {[
              { name: 'Арсений_pro', tier: 'Алмаз', text: 'Гайды по тактике реально работают. Поднялся с золота до алмаза за месяц.', ago: '2 дня назад' },
              { name: 'x_Viktoria', tier: 'Платина', text: 'Канал рулит! Всегда знаю о новых ивентах и успеваю фармить награды.', ago: '5 дней назад' },
              { name: 'DarkSniper47', tier: 'Мастер', text: 'Разборы оружия — огонь. Сменил стиль игры после их советов по снайперкам.', ago: '1 неделю назад' },
            ].map((r, i) => (
              <div key={i} className="p-4 rounded-xl border" style={{ background: '#111', borderColor: '#1a1a1a' }}>
                <div className="flex items-center gap-2.5 mb-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs flex-shrink-0" style={{ background: '#1a0a0a', color: '#e63946', border: '1px solid #2d0a0e' }}>
                    {r.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-white text-xs truncate">{r.name}</p>
                    <p className="text-[10px]" style={{ color: '#e63946' }}>{r.tier}</p>
                  </div>
                  <div className="flex gap-0.5 flex-shrink-0">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="w-2.5 h-2.5 fill-current" style={{ color: '#e63946' }} />
                    ))}
                  </div>
                </div>
                <p className="text-[#777] text-xs leading-relaxed mb-2">{r.text}</p>
                <p className="text-[#3a3a3a] text-[10px]">{r.ago}</p>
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
            Начни побеждать сегодня
          </h2>
          <p className="text-[#666] text-sm mb-6 text-pretty">
            38 000+ игроков уже внутри. Присоединись и получи доступ ко всем материалам бесплатно.
          </p>
          <a
            href="/go"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold transition-all active:scale-95 w-full sm:w-auto"
            style={{ background: '#e63946', color: '#fff', boxShadow: '0 8px 32px rgba(230,57,70,0.4)' }}
          >
            Получить доступ бесплатно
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
                <li><a href="mailto:support@so2top.ru" className="hover:text-white transition-colors">support@so2top.ru</a></li>
                <li><a href="https://t.me/so2top" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">@so2top</a></li>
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
