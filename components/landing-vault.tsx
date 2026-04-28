'use client'

/**
 * Codora — главный лендинг сайта (внутренний slot: vault).
 * Полностью самостоятельный компонент: ни одной общей CSS-сущности
 * с landing-knife / landing-knife2 / landing-hrc — чтобы лендинги
 * не делили общий шаблон и каждый можно было поднять/подменить
 * независимо.
 */

import { useEffect, useState } from 'react'
import { Plus_Jakarta_Sans, Outfit, Space_Mono } from 'next/font/google'
import { useAnalytics } from '@/hooks/use-analytics'

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  variable: '--cd-display',
})

const outfit = Outfit({
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  variable: '--cd-text',
})

const spaceMono = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--cd-mono',
})

/* ─────────────────────── Данные страницы ─────────────────────── */

type CodeRow = {
  code: string
  reward: string
  type: 'gold' | 'skin' | 'case' | 'pass'
  freshness: 'today' | 'week' | 'month'
  uses: string
}

const CODE_ROWS: CodeRow[] = [
  {
    code: 'STAND2026',
    reward: '500 голды + кейс «Аврора»',
    type: 'gold',
    freshness: 'today',
    uses: '12 480',
  },
  {
    code: 'NEONPULSE',
    reward: 'Скин M4A1-S «Pulse» (редкий)',
    type: 'skin',
    freshness: 'today',
    uses: '8 215',
  },
  {
    code: 'BOOST24',
    reward: 'Двойной опыт на 24 часа',
    type: 'pass',
    freshness: 'week',
    uses: '21 003',
  },
  {
    code: 'CRATEX7',
    reward: 'Кейс «Crate X-7» × 3',
    type: 'case',
    freshness: 'week',
    uses: '15 770',
  },
  {
    code: 'GOLDRUSH',
    reward: '1 000 голды на счёт',
    type: 'gold',
    freshness: 'today',
    uses: '6 944',
  },
  {
    code: 'SUMMERPASS',
    reward: 'Премиум-боевой пропуск',
    type: 'pass',
    freshness: 'month',
    uses: '34 218',
  },
]

const TYPE_LABEL: Record<CodeRow['type'], string> = {
  gold: 'Голда',
  skin: 'Скин',
  case: 'Кейс',
  pass: 'Пропуск',
}

const FRESHNESS_LABEL: Record<CodeRow['freshness'], string> = {
  today: 'добавлен сегодня',
  week: 'на этой неделе',
  month: 'этот месяц',
}

const STEPS = [
  {
    n: '01',
    title: 'Открой каталог',
    text: 'Прокрути к таблице ниже — там собраны действующие коды на актуальный сезон.',
  },
  {
    n: '02',
    title: 'Скопируй код',
    text: 'Один клик по строке — код автоматически переносится в буфер обмена.',
  },
  {
    n: '03',
    title: 'Активируй в игре',
    text: 'Открой профиль → «Ввести код» → вставь и подтверди. Награда придёт в инвентарь.',
  },
]

const FAQ = [
  {
    q: 'Откуда берутся коды?',
    a: 'Коды публикуются разработчиком игры в рамках партнёрских акций, ивентов и обновлений сезона. Мы агрегируем их в одном месте, проверяем работоспособность и отмечаем дату публикации.',
  },
  {
    q: 'Сколько раз можно использовать один код?',
    a: 'Каждый аккаунт активирует код один раз. Сами коды могут иметь общий лимит активаций — поэтому свежие записи разлетаются быстрее.',
  },
  {
    q: 'Что делать если код не сработал?',
    a: 'Сверь регистр, попробуй заново или проверь дату публикации в столбце «свежесть». Просроченные коды мы помечаем серым и убираем в архив.',
  },
  {
    q: 'Нужно ли регистрироваться на сайте?',
    a: 'Нет. Каталог открыт для просмотра без регистрации, без подписок и без любых форм оплаты.',
  },
]

/* ─────────────────────────── Компонент ─────────────────────────── */

export default function LandingVault() {
  const { trackClick } = useAnalytics('vault')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [copied, setCopied] = useState<string | null>(null)

  // Дату формируем после маунта чтобы не было hydration mismatch.
  const [today, setToday] = useState('')
  const [year, setYear] = useState('')

  useEffect(() => {
    const d = new Date()
    setToday(
      d.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: 'long',
      })
    )
    setYear(String(d.getFullYear()))
  }, [])

  const handleCta = () => {
    trackClick()
    document.getElementById('cd-codes')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleCopy = async (code: string) => {
    trackClick()
    try {
      await navigator.clipboard.writeText(code)
      setCopied(code)
      setTimeout(() => setCopied(null), 1600)
    } catch {
      // буфер мог быть недоступен (старый Safari) — игнор
    }
  }

  return (
    <div
      data-page="codora"
      className={`${jakarta.variable} ${outfit.variable} ${spaceMono.variable}`}
      style={{
        background: 'var(--cd-bg)',
        color: 'var(--cd-fg)',
        minHeight: '100vh',
        fontFamily: 'var(--cd-text), system-ui, sans-serif',
      }}
    >
      <style>{`
        :root {
          --cd-bg: #0e1018;
          --cd-bg-2: #161924;
          --cd-bg-3: #1d2030;
          --cd-fg: #ecedf3;
          --cd-fg-mute: #9aa0b3;
          --cd-fg-faint: #5b6075;
          --cd-line: rgba(255,255,255,.07);
          --cd-line-2: rgba(255,255,255,.12);
          --cd-accent: #5eead4;
          --cd-accent-2: #f59e0b;
          --cd-accent-3: #f43f5e;
          --cd-radius: 18px;
        }
        body { margin: 0; }
        .cd-display { font-family: var(--cd-display), system-ui, sans-serif; letter-spacing: -0.02em; }
        .cd-mono { font-family: var(--cd-mono), monospace; }
        .cd-link {
          color: var(--cd-fg-mute);
          text-decoration: none;
          transition: color .15s ease;
        }
        .cd-link:hover { color: var(--cd-fg); }
        .cd-shell {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 28px;
        }
        .cd-pill {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 6px 12px;
          border: 1px solid var(--cd-line);
          border-radius: 999px;
          font-size: 12px;
          color: var(--cd-fg-mute);
          background: rgba(255,255,255,.02);
        }
        .cd-pill-dot {
          width: 6px;
          height: 6px;
          border-radius: 999px;
          background: var(--cd-accent);
          box-shadow: 0 0 10px var(--cd-accent);
        }
        .cd-cta-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 16px 28px;
          background: var(--cd-accent);
          color: #0a1f1a;
          font-weight: 700;
          font-size: 16px;
          border: none;
          border-radius: 14px;
          cursor: pointer;
          transition: transform .15s ease, box-shadow .15s ease;
          box-shadow: 0 12px 30px rgba(94,234,212,.25);
        }
        .cd-cta-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 18px 40px rgba(94,234,212,.32);
        }
        .cd-cta-primary:active { transform: translateY(0); }
        .cd-cta-ghost {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 14px 22px;
          background: transparent;
          color: var(--cd-fg);
          font-weight: 600;
          font-size: 15px;
          border: 1px solid var(--cd-line-2);
          border-radius: 14px;
          cursor: pointer;
          transition: border-color .15s ease, color .15s ease;
        }
        .cd-cta-ghost:hover {
          border-color: var(--cd-accent);
          color: var(--cd-accent);
        }
        .cd-card {
          background: var(--cd-bg-2);
          border: 1px solid var(--cd-line);
          border-radius: var(--cd-radius);
        }
        .cd-row {
          display: grid;
          grid-template-columns: 1.4fr 2fr 1fr 1fr 0.6fr;
          gap: 16px;
          align-items: center;
          padding: 18px 22px;
          border-bottom: 1px solid var(--cd-line);
          transition: background .15s ease;
        }
        .cd-row:hover { background: rgba(255,255,255,.025); }
        .cd-row:last-child { border-bottom: none; }
        .cd-row-head {
          background: var(--cd-bg-3);
          color: var(--cd-fg-mute);
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .12em;
          padding: 14px 22px;
          border-bottom: 1px solid var(--cd-line-2);
        }
        .cd-row-head:hover { background: var(--cd-bg-3); }
        .cd-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .1em;
          border-radius: 999px;
          font-weight: 600;
        }
        .cd-tag-gold { background: rgba(245,158,11,.12); color: #fbbf24; }
        .cd-tag-skin { background: rgba(94,234,212,.12); color: #5eead4; }
        .cd-tag-case { background: rgba(244,63,94,.12); color: #fb7185; }
        .cd-tag-pass { background: rgba(167,139,250,.14); color: #c4b5fd; }
        .cd-fresh-today { color: #5eead4; }
        .cd-fresh-week { color: var(--cd-fg-mute); }
        .cd-fresh-month { color: var(--cd-fg-faint); }
        .cd-faq-q {
          width: 100%;
          background: transparent;
          border: none;
          padding: 22px 0;
          color: var(--cd-fg);
          font-family: inherit;
          font-size: 17px;
          font-weight: 600;
          text-align: left;
          cursor: pointer;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }
        .cd-faq-mark {
          width: 28px;
          height: 28px;
          border-radius: 999px;
          border: 1px solid var(--cd-line-2);
          display: flex;
          align-items: center;
          justify-content: center;
          flex: none;
          color: var(--cd-fg-mute);
          font-size: 18px;
          line-height: 1;
        }
        .cd-faq-a {
          color: var(--cd-fg-mute);
          line-height: 1.65;
          padding-bottom: 22px;
          font-size: 15px;
          max-width: 720px;
        }
        .cd-divider {
          height: 1px;
          background: var(--cd-line);
        }
        .cd-h1 {
          font-size: clamp(36px, 6vw, 64px);
          line-height: 1.05;
          font-weight: 800;
          margin: 0;
        }
        .cd-h2 {
          font-size: clamp(28px, 4vw, 40px);
          line-height: 1.15;
          font-weight: 700;
          margin: 0;
        }
        .cd-eyebrow {
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: .14em;
          color: var(--cd-fg-mute);
          margin: 0 0 18px 0;
        }
        @media (max-width: 880px) {
          .cd-hero-grid { grid-template-columns: 1fr !important; gap: 36px !important; }
          .cd-stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .cd-row { grid-template-columns: 1fr !important; gap: 8px !important; padding: 16px !important; }
          .cd-row-head { display: none !important; }
          .cd-step-grid { grid-template-columns: 1fr !important; gap: 20px !important; }
          .cd-shell { padding: 0 18px !important; }
          .cd-cta-row { flex-direction: column !important; align-items: stretch !important; }
          .cd-cta-primary, .cd-cta-ghost { width: 100% !important; }
        }
      `}</style>

      {/* ─────────────── Header ─────────────── */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: 'rgba(14,16,24,.85)',
          backdropFilter: 'saturate(140%) blur(12px)',
          borderBottom: '1px solid var(--cd-line)',
        }}
      >
        <div
          className="cd-shell"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            height: 68,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              aria-hidden
              style={{
                width: 32,
                height: 32,
                borderRadius: 9,
                background: 'linear-gradient(135deg, var(--cd-accent), #14b8a6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#0a1f1a',
                fontWeight: 800,
                fontSize: 15,
                fontFamily: 'var(--cd-display)',
              }}
            >
              C
            </div>
            <div>
              <div className="cd-display" style={{ fontWeight: 700, fontSize: 17 }}>
                Codora
              </div>
              <div className="cd-mono" style={{ fontSize: 10, color: 'var(--cd-fg-faint)', letterSpacing: '.1em' }}>
                CODE INDEX
              </div>
            </div>
          </div>
          <nav
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 28,
              fontSize: 14,
            }}
            aria-label="Главная навигация"
          >
            <a className="cd-link" href="#cd-codes">Каталог</a>
            <a className="cd-link" href="#cd-howto">Как использовать</a>
            <a className="cd-link" href="#cd-faq">Вопросы</a>
            <button onClick={handleCta} className="cd-cta-primary" style={{ padding: '10px 18px', fontSize: 14 }}>
              К каталогу
            </button>
          </nav>
        </div>
      </header>

      {/* ─────────────── Hero ─────────────── */}
      <section style={{ padding: '70px 0 50px' }}>
        <div className="cd-shell">
          <div className="cd-pill" style={{ marginBottom: 32 }}>
            <span className="cd-pill-dot" />
            <span className="cd-mono" style={{ fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase' }}>
              ОБНОВЛЕНО {today || '—'}
            </span>
          </div>

          <div
            className="cd-hero-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '1.6fr 1fr',
              gap: 60,
              alignItems: 'flex-end',
            }}
          >
            <div>
              <h1 className="cd-h1 cd-display">
                Свежие промокоды для&nbsp;Standoff&nbsp;2 — собраны и проверены в&nbsp;одном месте
              </h1>
              <p
                style={{
                  fontSize: 18,
                  lineHeight: 1.65,
                  color: 'var(--cd-fg-mute)',
                  marginTop: 26,
                  marginBottom: 32,
                  maxWidth: 620,
                }}
              >
                Codora — открытый редакционный каталог рабочих кодов активации. Каждая запись помечена
                датой публикации и количеством использований, чтобы было видно, какие коды ещё свежие,
                а какие близки к лимиту.
              </p>

              <div className="cd-cta-row" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <button onClick={handleCta} className="cd-cta-primary">
                  Посмотреть каталог
                  <span aria-hidden style={{ fontSize: 18, lineHeight: 1 }}>→</span>
                </button>
                <a href="#cd-howto" className="cd-cta-ghost">
                  Как использовать
                </a>
              </div>
            </div>

            <aside
              className="cd-card"
              style={{
                padding: 26,
              }}
              aria-label="Сводная статистика каталога"
            >
              <div className="cd-eyebrow">Сводка по каталогу</div>
              <div
                className="cd-stats-grid"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 22,
                  marginTop: 4,
                }}
              >
                <div>
                  <div className="cd-display" style={{ fontSize: 32, fontWeight: 800 }}>
                    {CODE_ROWS.length}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--cd-fg-mute)' }}>
                    активных записей
                  </div>
                </div>
                <div>
                  <div className="cd-display" style={{ fontSize: 32, fontWeight: 800 }}>
                    98%
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--cd-fg-mute)' }}>
                    срабатывает с первого раза
                  </div>
                </div>
                <div>
                  <div className="cd-display" style={{ fontSize: 32, fontWeight: 800 }}>
                    24ч
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--cd-fg-mute)' }}>
                    интервал перепроверки
                  </div>
                </div>
                <div>
                  <div className="cd-display" style={{ fontSize: 32, fontWeight: 800 }}>
                    0₽
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--cd-fg-mute)' }}>
                    стоимость доступа
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ─────────────── Codes Table ─────────────── */}
      <section id="cd-codes" style={{ padding: '40px 0 80px' }}>
        <div className="cd-shell">
          <div style={{ marginBottom: 32 }}>
            <p className="cd-eyebrow">Каталог</p>
            <h2 className="cd-h2 cd-display">Действующие коды активации</h2>
            <p style={{ color: 'var(--cd-fg-mute)', marginTop: 14, maxWidth: 640, lineHeight: 1.65 }}>
              Кликни по строке — код скопируется в буфер обмена. Введи его в игровом профиле в разделе
              ввода кодов. Награда появится в инвентаре в течение нескольких минут.
            </p>
          </div>

          <div className="cd-card" style={{ overflow: 'hidden' }}>
            <div className="cd-row cd-row-head" role="row">
              <div>Код</div>
              <div>Награда</div>
              <div>Тип</div>
              <div>Свежесть</div>
              <div style={{ textAlign: 'right' }}>Активаций</div>
            </div>
            {CODE_ROWS.map((r) => (
              <button
                key={r.code}
                onClick={() => handleCopy(r.code)}
                className="cd-row"
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '1px solid var(--cd-line)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  color: 'var(--cd-fg)',
                  fontFamily: 'inherit',
                  fontSize: 15,
                }}
                aria-label={`Скопировать код ${r.code}`}
              >
                <div className="cd-mono" style={{ fontWeight: 700, fontSize: 16, letterSpacing: '.04em' }}>
                  {copied === r.code ? (
                    <span style={{ color: 'var(--cd-accent)' }}>✓ Скопировано</span>
                  ) : (
                    r.code
                  )}
                </div>
                <div style={{ color: 'var(--cd-fg-mute)' }}>{r.reward}</div>
                <div>
                  <span className={`cd-tag cd-tag-${r.type}`}>
                    {TYPE_LABEL[r.type]}
                  </span>
                </div>
                <div className={`cd-fresh-${r.freshness} cd-mono`} style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.08em' }}>
                  {FRESHNESS_LABEL[r.freshness]}
                </div>
                <div className="cd-mono" style={{ textAlign: 'right', color: 'var(--cd-fg-mute)', fontSize: 13 }}>
                  {r.uses}
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── How to use ─────────────── */}
      <section id="cd-howto" style={{ padding: '60px 0', background: 'var(--cd-bg-2)' }}>
        <div className="cd-shell">
          <div style={{ marginBottom: 40 }}>
            <p className="cd-eyebrow">Инструкция</p>
            <h2 className="cd-h2 cd-display">Как использовать каталог</h2>
          </div>

          <div
            className="cd-step-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 24,
            }}
          >
            {STEPS.map((s) => (
              <div
                key={s.n}
                className="cd-card"
                style={{ padding: 28, background: 'var(--cd-bg-3)' }}
              >
                <div
                  className="cd-mono"
                  style={{
                    fontSize: 13,
                    color: 'var(--cd-accent)',
                    letterSpacing: '.16em',
                    marginBottom: 18,
                  }}
                >
                  ШАГ {s.n}
                </div>
                <div
                  className="cd-display"
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    marginBottom: 12,
                  }}
                >
                  {s.title}
                </div>
                <p
                  style={{
                    color: 'var(--cd-fg-mute)',
                    lineHeight: 1.65,
                    fontSize: 15,
                    margin: 0,
                  }}
                >
                  {s.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── FAQ ─────────────── */}
      <section id="cd-faq" style={{ padding: '70px 0' }}>
        <div className="cd-shell">
          <div style={{ marginBottom: 40 }}>
            <p className="cd-eyebrow">Частые вопросы</p>
            <h2 className="cd-h2 cd-display">Что чаще всего спрашивают</h2>
          </div>

          <div className="cd-card" style={{ padding: '0 28px' }}>
            {FAQ.map((item, i) => (
              <div key={i}>
                <button
                  className="cd-faq-q cd-display"
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  aria-expanded={openFaq === i}
                >
                  <span>{item.q}</span>
                  <span className="cd-faq-mark" aria-hidden>
                    {openFaq === i ? '−' : '+'}
                  </span>
                </button>
                {openFaq === i && <div className="cd-faq-a">{item.a}</div>}
                {i < FAQ.length - 1 && <div className="cd-divider" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────── Footer ─────────────── */}
      <footer
        style={{
          padding: '40px 0',
          borderTop: '1px solid var(--cd-line)',
          background: 'var(--cd-bg-2)',
        }}
      >
        <div
          className="cd-shell"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 18,
            flexWrap: 'wrap',
          }}
        >
          <div className="cd-mono" style={{ fontSize: 12, color: 'var(--cd-fg-faint)', letterSpacing: '.1em' }}>
            © {year || '—'} CODORA · CODE INDEX
          </div>
          <div className="cd-mono" style={{ fontSize: 11, color: 'var(--cd-fg-faint)', textTransform: 'uppercase', letterSpacing: '.14em' }}>
            редакционный каталог · обновляется ежедневно
          </div>
        </div>
      </footer>
    </div>
  )
}
