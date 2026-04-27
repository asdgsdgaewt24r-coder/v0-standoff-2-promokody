'use client'

import { useState } from 'react'
import { useAnalytics } from '@/hooks/use-analytics'

const codes = [
  { code: 'VAULT25', reward: '400 голды', desc: 'Стартовый бонус для новых аккаунтов — 400 единиц игровой валюты без вложений.', badge: 'HOT', hot: true },
  { code: 'SPRING2025', reward: '1 кейс "Весна"', desc: 'Эксклюзивный весенний кейс с тематическими скинами для оружия.', badge: 'HOT', hot: true },
  { code: 'PRGWT2025', reward: '350 голды + спрей команды', desc: 'Промокод для зрителей Pro League 2025 — голда и уникальный командный спрей.', badge: 'HOT', hot: true },
  { code: 'REX10K', reward: '250 голды + аватар', desc: 'Партнёрский код стримера REX — голда и уникальный аватар его фирменного стиля.', badge: 'Стример', hot: false },
  { code: 'AXLE6YEARS', reward: '600 голды', desc: '600 единиц голды в честь шестилетия студии Axlebolt.', badge: 'Юбилей', hot: false },
]

const guides = [
  { num: '01', title: 'Как держать прицел: базовый контроль отдачи', desc: 'Разбираем физику отдачи в SO2, учимся тянуть мышь правильно и перестаём делать "конус смерти" при спрее.', cat: 'Механика', difficulty: 'medium', time: '9 мин' },
  { num: '02', title: 'Province: как захватить мид и выиграть раунд', desc: 'Разбор ключевых позиций на Province — где стоять T-side и CT-side чтобы контролировать центр карты.', cat: 'Карты', difficulty: 'medium', time: '7 мин' },
  { num: '03', title: 'Экономика в SO2: когда покупать, когда сейвить', desc: 'Когда форс-байть, когда сейвить оружие и как не сливать деньги команды в пустой раунд.', cat: 'Стратегия', difficulty: 'easy', time: '6 мин' },
  { num: '04', title: 'Ежедневные упражнения на аим: 20 минут в день', desc: 'Программа тренировок на месяц — аим, флик и отслеживание движущейся цели. Без читов, только практика.', cat: 'Тренировка', difficulty: 'easy', time: '8 мин' },
]

function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <button
      onClick={handleCopy}
      style={{
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
        fontSize: 13,
        fontWeight: 600,
        background: copied ? 'rgba(200,255,0,.12)' : 'rgba(61,155,255,.15)',
        border: `1px solid ${copied ? 'rgba(200,255,0,.3)' : 'rgba(61,155,255,.3)'}`,
        color: copied ? '#c8ff00' : '#3d9bff',
        padding: '6px 16px',
        borderRadius: 8,
        cursor: 'pointer',
        transition: 'all .18s',
        whiteSpace: 'nowrap' as const,
      }}
    >
      {copied ? 'Скопировано!' : 'Скопировать'}
    </button>
  )
}

export default function LandingVault() {
  const { trackClick } = useAnalytics('vault')

  const handleCtaClick = () => {
    trackClick()
    document.getElementById('codes')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div style={{ background: '#07080f', color: '#e8eaf6', minHeight: '100vh', fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=DM+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap');
        .vault-nav-link { font-size:14px; font-weight:500; color:#6b7090; padding:6px 12px; border-radius:8px; transition:color .18s,background .18s; text-decoration:none; }
        .vault-nav-link:hover { color:#e8eaf6; background:#1e2136; }
        .vault-nav-link.active { color:#3d9bff; background:rgba(61,155,255,.15); }
        .vault-code-item { display:flex; align-items:center; gap:16px; background:#0e1019; border:1px solid #1e2136; border-radius:10px; padding:16px 20px; transition:border-color .18s,background .18s; flex-wrap:wrap; }
        .vault-code-item:hover { border-color:#2d3358; background:#131520; }
        .vault-code-item.hot { border-color:rgba(61,155,255,.4); }
        .vault-guide-item { display:flex; align-items:flex-start; gap:16px; background:#0e1019; border:1px solid #1e2136; border-radius:10px; padding:20px; text-decoration:none; color:#e8eaf6; transition:border-color .18s,background .18s; }
        .vault-guide-item:hover { border-color:#2d3358; background:#131520; text-decoration:none; }
        .vault-btn-primary { display:inline-flex; align-items:center; font-family:'Space Grotesk',system-ui,sans-serif; font-size:15px; font-weight:600; border-radius:10px; padding:12px 24px; cursor:pointer; border:none; background:#3d9bff; color:#07080f; box-shadow:0 0 24px rgba(61,155,255,.35); transition:all .18s; text-decoration:none; }
        .vault-btn-primary:hover { background:#5aaeff; box-shadow:0 0 32px rgba(61,155,255,.55); text-decoration:none; }
        .vault-btn-secondary { display:inline-flex; align-items:center; font-family:'Space Grotesk',system-ui,sans-serif; font-size:15px; font-weight:600; border-radius:10px; padding:12px 24px; cursor:pointer; background:transparent; color:#e8eaf6; border:1px solid #1e2136; transition:all .18s; text-decoration:none; }
        .vault-btn-secondary:hover { border-color:#2d3358; background:#0e1019; text-decoration:none; }
        @media (max-width:640px) {
          .vault-stats { flex-direction:column !important; }
          .vault-stat { border-right:none !important; border-bottom:1px solid #1e2136 !important; }
          .vault-stat:last-child { border-bottom:none !important; }
        }
      `}</style>

      {/* HEADER */}
      <header style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(7,8,15,.9)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #1e2136' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', maxWidth: 1100, margin: '0 auto' }}>
          <span style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 22, fontWeight: 700, color: '#e8eaf6', letterSpacing: -0.5 }}>
            <span style={{ color: '#3d9bff' }}>V</span>AULT
          </span>
          <nav style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <a href="#" className="vault-nav-link active">Главная</a>
            <a href="#codes" className="vault-nav-link">Промокоды</a>
            <a href="#guides" className="vault-nav-link">Гайды</a>
          </nav>
        </div>
      </header>

      {/* HERO */}
      <section style={{ padding: '80px 20px 64px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 700px 400px at 50% 0%, rgba(61,155,255,.08) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(61,155,255,.15)', border: '1px solid rgba(61,155,255,.3)', color: '#3d9bff', fontSize: 12, fontWeight: 600, padding: '4px 12px', borderRadius: 20, letterSpacing: 0.5, textTransform: 'uppercase' as const, marginBottom: 24 }}>
            <span style={{ width: 6, height: 6, background: '#3d9bff', borderRadius: '50%', display: 'inline-block' }} />
            Актуальные промокоды 2025
          </div>
          <h1 style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 'clamp(36px, 6vw, 64px)', fontWeight: 700, lineHeight: 1.1, letterSpacing: -1.5, color: '#e8eaf6', marginBottom: 20 }}>
            Бесплатные награды<br />в <em style={{ fontStyle: 'normal', color: '#c8ff00' }}>Standoff 2</em>
          </h1>
          <p style={{ fontSize: 18, color: '#6b7090', maxWidth: 560, margin: '0 auto 36px', lineHeight: 1.65 }}>
            Рабочие промокоды на голду и скины, плюс гайды от реальных игроков — всё в одном месте.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' as const }}>
            <button onClick={handleCtaClick} className="vault-btn-primary">
              Промокоды →
            </button>
            <a href="#guides" className="vault-btn-secondary">Гайды</a>
          </div>
        </div>
      </section>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 20px' }}>

        {/* STATS */}
        <div className="vault-stats" style={{ display: 'flex', border: '1px solid #1e2136', borderRadius: 10, overflow: 'hidden', marginBottom: 56 }}>
          {[
            { val: '7', label: 'активных промокодов' },
            { val: '8', label: 'тактических гайдов' },
            { val: '0₽', label: 'стоимость' },
          ].map((s, i, arr) => (
            <div key={s.label} className="vault-stat" style={{ flex: 1, padding: 20, textAlign: 'center', borderRight: i < arr.length - 1 ? '1px solid #1e2136' : 'none' }}>
              <span style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 28, fontWeight: 700, color: '#3d9bff', display: 'block' }}>{s.val}</span>
              <div style={{ fontSize: 12, color: '#6b7090', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* CODES */}
        <section id="codes" style={{ padding: '56px 0' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap' as const, gap: 12 }}>
            <h2 style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 26, fontWeight: 700, color: '#e8eaf6', letterSpacing: -0.5 }}>Горячие промокоды</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {codes.map((c) => (
              <div key={c.code} className={`vault-code-item${c.hot ? ' hot' : ''}`}>
                <span style={{
                  fontFamily: "'Space Grotesk', system-ui, sans-serif",
                  fontSize: 13, fontWeight: 700,
                  background: c.hot ? 'rgba(61,155,255,.15)' : '#151724',
                  border: `1px solid ${c.hot ? 'rgba(61,155,255,.3)' : '#1e2136'}`,
                  color: c.hot ? '#3d9bff' : '#6b7090',
                  padding: '2px 10px', borderRadius: 6, whiteSpace: 'nowrap' as const,
                }}>{c.badge}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 15, fontWeight: 600, color: '#e8eaf6', marginBottom: 2 }}>{c.code}</h3>
                  <p style={{ fontSize: 13, color: '#6b7090' }}>{c.desc}</p>
                </div>
                <span style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 14, fontWeight: 600, color: '#c8ff00', whiteSpace: 'nowrap' as const }}>{c.reward}</span>
                <CopyButton code={c.code} />
              </div>
            ))}
          </div>
        </section>

        {/* GUIDES */}
        <section id="guides" style={{ padding: '56px 0', borderTop: '1px solid #1e2136' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 32, flexWrap: 'wrap' as const, gap: 12 }}>
            <h2 style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 26, fontWeight: 700, color: '#e8eaf6', letterSpacing: -0.5 }}>Свежие гайды</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {guides.map((g) => (
              <div key={g.num} className="vault-guide-item">
                <span style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 22, fontWeight: 700, color: '#2d3358', minWidth: 32, lineHeight: 1, marginTop: 2 }}>{g.num}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <h3 style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 15, fontWeight: 600, marginBottom: 4, lineHeight: 1.35 }}>{g.title}</h3>
                  <p style={{ fontSize: 13, color: '#6b7090', lineHeight: 1.5 }}>{g.desc}</p>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' as const }}>
                    <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: 0.4, padding: '2px 8px', borderRadius: 5, background: 'rgba(61,155,255,.15)', color: '#3d9bff', border: '1px solid rgba(61,155,255,.25)' }}>{g.cat}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: 0.4, padding: '2px 8px', borderRadius: 5, background: g.difficulty === 'easy' ? 'rgba(74,222,128,.08)' : 'rgba(250,204,21,.08)', color: g.difficulty === 'easy' ? '#4ade80' : '#facc15', border: `1px solid ${g.difficulty === 'easy' ? 'rgba(74,222,128,.25)' : 'rgba(250,204,21,.25)'}` }}>{g.difficulty === 'easy' ? 'Легко' : 'Средне'}</span>
                    <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase' as const, letterSpacing: 0.4, padding: '2px 8px', borderRadius: 5, background: '#151724', color: '#6b7090', border: '1px solid #1e2136' }}>{g.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* FOOTER */}
      <footer style={{ borderTop: '1px solid #1e2136', padding: '32px 20px', marginTop: 40 }}>
        <div style={{ maxWidth: 1100, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' as const, gap: 16 }}>
          <div style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif", fontSize: 16, fontWeight: 700, color: '#6b7090' }}>
            <span style={{ color: '#3d9bff' }}>V</span>AULT
          </div>
          <nav style={{ display: 'flex', gap: 16, flexWrap: 'wrap' as const }}>
            {['О проекте', 'FAQ', 'Конфиденциальность', 'Правила'].map((l) => (
              <a key={l} href="#" style={{ fontSize: 13, color: '#6b7090', textDecoration: 'none' }}>{l}</a>
            ))}
          </nav>
          <p style={{ fontSize: 12, color: '#6b7090', width: '100%', textAlign: 'center', marginTop: 8 }}>
            &copy; 2025 VAULT · Независимый ресурс, не аффилирован с Axlebolt
          </p>
        </div>
      </footer>
    </div>
  )
}
