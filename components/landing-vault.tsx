'use client'

import { useState } from 'react'
import { useAnalytics } from '@/hooks/use-analytics'

// ─── Data ────────────────────────────────────────────────────────────────────

const PROMO_LIST = [
  {
    id: 'p1',
    code: 'VAULT25',
    reward: '400 голды',
    category: 'Валюта',
    status: 'active' as const,
    verified: '27 апр 2025',
  },
  {
    id: 'p2',
    code: 'SPRING2025',
    reward: 'Кейс «Весна»',
    category: 'Кейс',
    status: 'active' as const,
    verified: '26 апр 2025',
  },
  {
    id: 'p3',
    code: 'PRGWT2025',
    reward: '350 голды + спрей',
    category: 'Валюта',
    status: 'active' as const,
    verified: '25 апр 2025',
  },
  {
    id: 'p4',
    code: 'REX10K',
    reward: '250 голды + аватар',
    category: 'Партнёрский',
    status: 'active' as const,
    verified: '24 апр 2025',
  },
  {
    id: 'p5',
    code: 'AXLE6YEARS',
    reward: '600 голды',
    category: 'Юбилейный',
    status: 'active' as const,
    verified: '20 апр 2025',
  },
  {
    id: 'p6',
    code: 'GAMBIT2024',
    reward: '200 голды',
    category: 'Валюта',
    status: 'expired' as const,
    verified: '01 янв 2025',
  },
]

const FAQ_ITEMS = [
  {
    q: 'Где вводить промокод в Standoff 2?',
    a: 'Откройте игру, зайдите в раздел «Магазин» (нижнее меню), пролистайте вниз до поля «Промокод» и вставьте скопированный код. Нажмите «Активировать».',
  },
  {
    q: 'Почему промокод не работает?',
    a: 'Возможные причины: код истёк, вы уже активировали его на этом аккаунте, или код введён с ошибкой. Используйте кнопку «Скопировать» — она исключает опечатки.',
  },
  {
    q: 'Сколько промокодов можно активировать?',
    a: 'Каждый промокод активируется один раз на аккаунт. Количество разных кодов — неограниченно, если срок их действия не истёк.',
  },
  {
    q: 'Откуда берутся промокоды?',
    a: 'Разработчик Axlebolt выпускает коды по поводу обновлений, партнёрств, турниров и юбилеев. Мы собираем и проверяем все актуальные коды из официальных источников.',
  },
]

// ─── Sub-components ───────────────────────────────────────────────────────────

function CopyBtn({ code }: { code: string }) {
  const [state, setState] = useState<'idle' | 'done'>('idle')

  const handle = () => {
    navigator.clipboard.writeText(code).then(() => {
      setState('done')
      setTimeout(() => setState('idle'), 2000)
    })
  }

  return (
    <button
      onClick={handle}
      data-copied={state === 'done'}
      style={{
        fontFamily: 'var(--fv-mono)',
        fontSize: 12,
        fontWeight: 600,
        letterSpacing: 0.3,
        padding: '5px 14px',
        borderRadius: 6,
        border: state === 'done' ? '1px solid rgba(0,232,122,0.5)' : '1px solid rgba(255,255,255,0.12)',
        background: state === 'done' ? 'rgba(0,232,122,0.1)' : 'rgba(255,255,255,0.05)',
        color: state === 'done' ? '#00e87a' : 'rgba(255,255,255,0.7)',
        cursor: 'pointer',
        transition: 'all 0.15s',
        whiteSpace: 'nowrap' as const,
      }}
    >
      {state === 'done' ? 'Скопировано' : 'Скопировать'}
    </button>
  )
}

function FaqRow({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div
      style={{
        borderTop: '1px solid rgba(255,255,255,0.07)',
        padding: '18px 0',
      }}
    >
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex',
          width: '100%',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left' as const,
          padding: 0,
        }}
      >
        <span
          style={{
            fontFamily: 'var(--fv-sans)',
            fontSize: 15,
            fontWeight: 500,
            color: 'rgba(255,255,255,0.9)',
            lineHeight: 1.45,
          }}
        >
          {q}
        </span>
        <span
          style={{
            fontFamily: 'var(--fv-mono)',
            fontSize: 18,
            color: '#00e87a',
            flexShrink: 0,
            lineHeight: 1,
            transform: open ? 'rotate(45deg)' : 'none',
            transition: 'transform 0.2s',
            display: 'inline-block',
          }}
        >
          +
        </span>
      </button>
      {open && (
        <p
          style={{
            fontFamily: 'var(--fv-sans)',
            fontSize: 14,
            color: 'rgba(255,255,255,0.45)',
            lineHeight: 1.7,
            marginTop: 12,
            maxWidth: 680,
          }}
        >
          {a}
        </p>
      )}
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function LandingVault() {
  const { trackClick } = useAnalytics('vault')

  const handleGetCode = () => {
    trackClick()
    window.location.href = '/sub'
  }

  const active = PROMO_LIST.filter((p) => p.status === 'active')
  const expired = PROMO_LIST.filter((p) => p.status === 'expired')

  return (
    <div
      data-page="promo-guide"
      style={{
        '--fv-bg': '#0a0a0a',
        '--fv-surface': '#111111',
        '--fv-border': 'rgba(255,255,255,0.07)',
        '--fv-text': 'rgba(255,255,255,0.92)',
        '--fv-muted': 'rgba(255,255,255,0.38)',
        '--fv-accent': '#00e87a',
        '--fv-sans': "'Inter', system-ui, -apple-system, sans-serif",
        '--fv-head': "'Syne', system-ui, sans-serif",
        '--fv-mono': "'JetBrains Mono', 'Fira Code', monospace",
        background: 'var(--fv-bg)',
        color: 'var(--fv-text)',
        minHeight: '100vh',
        fontFamily: 'var(--fv-sans)',
      } as React.CSSProperties}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;600&display=swap');

        [data-page="promo-guide"] * { box-sizing: border-box; margin: 0; padding: 0; }

        .fv-link { color: var(--fv-muted); text-decoration: none; font-size: 13px; font-weight: 500; transition: color 0.15s; }
        .fv-link:hover { color: var(--fv-text); }

        .fv-row { display: flex; align-items: center; gap: 12px; padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.06); transition: background 0.15s; }
        .fv-row:hover { background: rgba(255,255,255,0.025); }
        .fv-row:last-child { border-bottom: none; }

        .fv-tag {
          display: inline-flex;
          align-items: center;
          font-family: var(--fv-mono);
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          padding: 3px 8px;
          border-radius: 4px;
        }

        .fv-step-num {
          font-family: var(--fv-head);
          font-size: 42px;
          font-weight: 800;
          line-height: 1;
          color: rgba(0,232,122,0.15);
          min-width: 52px;
        }

        @media (max-width: 640px) {
          .fv-hero-grid { flex-direction: column !important; }
          .fv-steps-grid { flex-direction: column !important; }
          .fv-hide-sm { display: none !important; }
          .fv-nav { gap: 12px !important; }
        }
      `}</style>

      {/* ── Top bar ── */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(10,10,10,0.85)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid var(--fv-border)',
        }}
      >
        <div
          style={{
            maxWidth: 1080,
            margin: '0 auto',
            padding: '0 20px',
            height: 54,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {/* Logo */}
          <div
            style={{
              fontFamily: 'var(--fv-head)',
              fontSize: 17,
              fontWeight: 700,
              letterSpacing: -0.3,
              color: 'var(--fv-text)',
            }}
          >
            Promo<span style={{ color: 'var(--fv-accent)' }}>Base</span>
          </div>

          {/* Nav */}
          <nav className="fv-nav" style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
            <a href="#codes" className="fv-link">Промокоды</a>
            <a href="#activate" className="fv-link">Активация</a>
            <a href="#faq" className="fv-link">FAQ</a>
            <button
              onClick={handleGetCode}
              style={{
                fontFamily: 'var(--fv-sans)',
                fontSize: 13,
                fontWeight: 600,
                padding: '7px 16px',
                borderRadius: 8,
                border: 'none',
                background: 'var(--fv-accent)',
                color: '#0a0a0a',
                cursor: 'pointer',
                transition: 'opacity 0.15s',
              }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
              onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
            >
              Получить код
            </button>
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section
        style={{
          maxWidth: 1080,
          margin: '0 auto',
          padding: '64px 20px 48px',
        }}
      >
        <div
          className="fv-hero-grid"
          style={{ display: 'flex', alignItems: 'flex-start', gap: 48 }}
        >
          {/* Left */}
          <div style={{ flex: '1 1 480px' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontFamily: 'var(--fv-mono)',
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: 1,
                textTransform: 'uppercase' as const,
                color: 'var(--fv-accent)',
                marginBottom: 20,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: 'var(--fv-accent)',
                  display: 'inline-block',
                  boxShadow: '0 0 6px #00e87a',
                }}
              />
              Обновлено 27 апреля 2025
            </div>

            <h1
              style={{
                fontFamily: 'var(--fv-head)',
                fontSize: 'clamp(34px, 5.5vw, 58px)',
                fontWeight: 800,
                lineHeight: 1.08,
                letterSpacing: -1.5,
                color: 'var(--fv-text)',
                marginBottom: 20,
              }}
            >
              Бесплатные
              <br />
              промокоды
              <br />
              <span
                style={{
                  color: 'var(--fv-accent)',
                  fontStyle: 'italic',
                  fontFamily: 'var(--fv-head)',
                }}
              >
                Standoff 2
              </span>
            </h1>

            <p
              style={{
                fontFamily: 'var(--fv-sans)',
                fontSize: 16,
                color: 'rgba(255,255,255,0.45)',
                lineHeight: 1.7,
                maxWidth: 440,
                marginBottom: 32,
              }}
            >
              База актуальных промокодов на голду, скины и кейсы — проверяем вручную перед каждой публикацией.
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' as const }}>
              <button
                onClick={handleGetCode}
                style={{
                  fontFamily: 'var(--fv-sans)',
                  fontSize: 14,
                  fontWeight: 600,
                  padding: '12px 24px',
                  borderRadius: 10,
                  border: 'none',
                  background: 'var(--fv-accent)',
                  color: '#0a0a0a',
                  cursor: 'pointer',
                  transition: 'transform 0.15s, opacity 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
                onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
              >
                Получить промокод
              </button>
              <a
                href="#codes"
                style={{
                  fontFamily: 'var(--fv-sans)',
                  fontSize: 14,
                  fontWeight: 600,
                  padding: '12px 24px',
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'transparent',
                  color: 'rgba(255,255,255,0.7)',
                  cursor: 'pointer',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  transition: 'border-color 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.3)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)')}
              >
                Смотреть коды
              </a>
            </div>
          </div>

          {/* Right — stat cards */}
          <div
            className="fv-hide-sm"
            style={{
              flex: '0 0 auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              minWidth: 220,
            }}
          >
            {[
              { label: 'Активных кодов', val: active.length.toString(), accent: true },
              { label: 'Истёкших кодов', val: expired.length.toString(), accent: false },
              { label: 'Стоимость', val: 'Бесплатно', accent: false },
              { label: 'Регистрация', val: 'Не нужна', accent: false },
            ].map((s) => (
              <div
                key={s.label}
                style={{
                  padding: '14px 20px',
                  borderRadius: 10,
                  border: s.accent
                    ? '1px solid rgba(0,232,122,0.2)'
                    : '1px solid var(--fv-border)',
                  background: s.accent
                    ? 'rgba(0,232,122,0.05)'
                    : 'var(--fv-surface)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 24,
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--fv-sans)',
                    fontSize: 13,
                    color: 'rgba(255,255,255,0.4)',
                  }}
                >
                  {s.label}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--fv-head)',
                    fontSize: 17,
                    fontWeight: 700,
                    color: s.accent ? 'var(--fv-accent)' : 'var(--fv-text)',
                  }}
                >
                  {s.val}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Promo table ── */}
      <section
        id="codes"
        style={{
          maxWidth: 1080,
          margin: '0 auto',
          padding: '0 20px 64px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 20,
            flexWrap: 'wrap' as const,
            gap: 12,
          }}
        >
          <h2
            style={{
              fontFamily: 'var(--fv-head)',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: -0.4,
              color: 'var(--fv-text)',
            }}
          >
            Таблица промокодов
          </h2>
          <span
            style={{
              fontFamily: 'var(--fv-mono)',
              fontSize: 11,
              color: 'rgba(255,255,255,0.3)',
              letterSpacing: 0.5,
              textTransform: 'uppercase' as const,
            }}
          >
            {active.length} активных · {expired.length} истёкших
          </span>
        </div>

        <div
          style={{
            borderRadius: 12,
            border: '1px solid var(--fv-border)',
            overflow: 'hidden',
            background: 'var(--fv-surface)',
          }}
        >
          {/* Table header */}
          <div
            className="fv-row"
            style={{
              background: 'rgba(255,255,255,0.03)',
              borderBottom: '1px solid var(--fv-border)',
              cursor: 'default',
            }}
          >
            <span style={{ flex: '0 0 120px', fontFamily: 'var(--fv-mono)', fontSize: 10, letterSpacing: 1, textTransform: 'uppercase' as const, color: 'rgba(255,255,255,0.3)' }}>Код</span>
            <span style={{ flex: 1, fontFamily: 'var(--fv-mono)', fontSize: 10, letterSpacing: 1, textTransform: 'uppercase' as const, color: 'rgba(255,255,255,0.3)' }}>Награда</span>
            <span className="fv-hide-sm" style={{ flex: '0 0 100px', fontFamily: 'var(--fv-mono)', fontSize: 10, letterSpacing: 1, textTransform: 'uppercase' as const, color: 'rgba(255,255,255,0.3)' }}>Тип</span>
            <span className="fv-hide-sm" style={{ flex: '0 0 110px', fontFamily: 'var(--fv-mono)', fontSize: 10, letterSpacing: 1, textTransform: 'uppercase' as const, color: 'rgba(255,255,255,0.3)' }}>Проверен</span>
            <span style={{ flex: '0 0 110px', fontFamily: 'var(--fv-mono)', fontSize: 10, letterSpacing: 1, textTransform: 'uppercase' as const, color: 'rgba(255,255,255,0.3)' }}>Статус</span>
          </div>

          {PROMO_LIST.map((p) => (
            <div key={p.id} className="fv-row">
              {/* Code */}
              <span
                style={{
                  flex: '0 0 120px',
                  fontFamily: 'var(--fv-mono)',
                  fontSize: 13,
                  fontWeight: 600,
                  color: p.status === 'active' ? 'var(--fv-text)' : 'rgba(255,255,255,0.3)',
                  textDecoration: p.status === 'expired' ? 'line-through' : 'none',
                }}
              >
                {p.code}
              </span>

              {/* Reward */}
              <span
                style={{
                  flex: 1,
                  fontFamily: 'var(--fv-sans)',
                  fontSize: 14,
                  color: p.status === 'active' ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.25)',
                }}
              >
                {p.reward}
              </span>

              {/* Category tag */}
              <span
                className="fv-tag fv-hide-sm"
                style={{
                  flex: '0 0 100px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  color: 'rgba(255,255,255,0.35)',
                }}
              >
                {p.category}
              </span>

              {/* Verified date */}
              <span
                className="fv-hide-sm"
                style={{
                  flex: '0 0 110px',
                  fontFamily: 'var(--fv-mono)',
                  fontSize: 11,
                  color: 'rgba(255,255,255,0.25)',
                }}
              >
                {p.verified}
              </span>

              {/* Status + copy */}
              <div
                style={{
                  flex: '0 0 110px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                {p.status === 'active' ? (
                  <CopyBtn code={p.code} />
                ) : (
                  <span
                    className="fv-tag"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      color: 'rgba(255,255,255,0.2)',
                    }}
                  >
                    Истёк
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How to activate ── */}
      <section
        id="activate"
        style={{
          borderTop: '1px solid var(--fv-border)',
          padding: '56px 20px',
        }}
      >
        <div style={{ maxWidth: 1080, margin: '0 auto' }}>
          <h2
            style={{
              fontFamily: 'var(--fv-head)',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: -0.4,
              color: 'var(--fv-text)',
              marginBottom: 36,
            }}
          >
            Как активировать промокод
          </h2>

          <div
            className="fv-steps-grid"
            style={{ display: 'flex', gap: 16 }}
          >
            {[
              {
                n: '01',
                title: 'Скопируйте код',
                body: 'Нажмите «Скопировать» рядом с нужным промокодом — он автоматически попадёт в буфер обмена устройства.',
              },
              {
                n: '02',
                title: 'Откройте Standoff 2',
                body: 'Зайдите в профиль игры, перейдите в Магазин и найдите поле ввода промокода в нижней части экрана.',
              },
              {
                n: '03',
                title: 'Получите награду',
                body: 'Вставьте код в поле и нажмите «Активировать». Голда или предмет поступит в инвентарь в течение 1–2 минут.',
              },
            ].map((s) => (
              <div
                key={s.n}
                style={{
                  flex: 1,
                  padding: '24px 24px 28px',
                  borderRadius: 12,
                  border: '1px solid var(--fv-border)',
                  background: 'var(--fv-surface)',
                }}
              >
                <div className="fv-step-num">{s.n}</div>
                <h3
                  style={{
                    fontFamily: 'var(--fv-head)',
                    fontSize: 16,
                    fontWeight: 700,
                    color: 'var(--fv-text)',
                    marginTop: 12,
                    marginBottom: 8,
                  }}
                >
                  {s.title}
                </h3>
                <p
                  style={{
                    fontFamily: 'var(--fv-sans)',
                    fontSize: 14,
                    color: 'rgba(255,255,255,0.4)',
                    lineHeight: 1.65,
                  }}
                >
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA banner ── */}
      <section style={{ padding: '0 20px 56px' }}>
        <div
          style={{
            maxWidth: 1080,
            margin: '0 auto',
            borderRadius: 14,
            border: '1px solid rgba(0,232,122,0.2)',
            background: 'rgba(0,232,122,0.04)',
            padding: '36px 40px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 24,
            flexWrap: 'wrap' as const,
          }}
        >
          <div>
            <h2
              style={{
                fontFamily: 'var(--fv-head)',
                fontSize: 22,
                fontWeight: 700,
                color: 'var(--fv-text)',
                marginBottom: 6,
              }}
            >
              Получи все промокоды за 60 секунд
            </h2>
            <p
              style={{
                fontFamily: 'var(--fv-sans)',
                fontSize: 14,
                color: 'rgba(255,255,255,0.4)',
              }}
            >
              Без регистрации и подписок. Активируй прямо сейчас.
            </p>
          </div>
          <button
            onClick={handleGetCode}
            style={{
              fontFamily: 'var(--fv-sans)',
              fontSize: 14,
              fontWeight: 600,
              padding: '12px 28px',
              borderRadius: 10,
              border: 'none',
              background: 'var(--fv-accent)',
              color: '#0a0a0a',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'opacity 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
            onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
          >
            Перейти к получению
          </button>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section
        id="faq"
        style={{
          borderTop: '1px solid var(--fv-border)',
          padding: '56px 20px',
        }}
      >
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <h2
            style={{
              fontFamily: 'var(--fv-head)',
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: -0.4,
              color: 'var(--fv-text)',
              marginBottom: 8,
            }}
          >
            Частые вопросы
          </h2>
          <p
            style={{
              fontFamily: 'var(--fv-sans)',
              fontSize: 14,
              color: 'rgba(255,255,255,0.35)',
              marginBottom: 32,
            }}
          >
            Ответы на вопросы об активации промокодов и работе базы
          </p>
          <div style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            {FAQ_ITEMS.map((item) => (
              <FaqRow key={item.q} q={item.q} a={item.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer
        style={{
          borderTop: '1px solid var(--fv-border)',
          padding: '28px 20px',
        }}
      >
        <div
          style={{
            maxWidth: 1080,
            margin: '0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap' as const,
            gap: 16,
          }}
        >
          <span
            style={{
              fontFamily: 'var(--fv-head)',
              fontSize: 15,
              fontWeight: 700,
              color: 'rgba(255,255,255,0.35)',
            }}
          >
            Promo<span style={{ color: 'var(--fv-accent)' }}>Base</span>
          </span>
          <nav style={{ display: 'flex', gap: 20, flexWrap: 'wrap' as const }}>
            <a href="/about" className="fv-link">О проекте</a>
            <a href="/faq" className="fv-link">FAQ</a>
            <a href="/privacy" className="fv-link">Конфиденциальность</a>
            <a href="/terms" className="fv-link">Правила</a>
            <a href="/contact" className="fv-link">Контакты</a>
          </nav>
          <p
            style={{
              width: '100%',
              fontFamily: 'var(--fv-mono)',
              fontSize: 11,
              color: 'rgba(255,255,255,0.18)',
              textAlign: 'center' as const,
              marginTop: 4,
            }}
          >
            © 2025 PromoBase · Независимый ресурс фанатов Standoff 2 · Не аффилирован с Axlebolt Ltd.
          </p>
        </div>
      </footer>
    </div>
  )
}
