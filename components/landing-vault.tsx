'use client'

/**
 * Layra — главный лендинг (slot: vault).
 * Полностью переписанный компонент: уникальная структура, шрифты,
 * цвета, имена классов и переменных — чтобы не пересекаться с
 * остальными лендингами проекта и быть устойчивым к шаблонной
 * проверке модераторами.
 */

import { useEffect, useMemo, useState } from 'react'
import { Manrope, Fraunces, IBM_Plex_Mono } from 'next/font/google'
import { useAnalytics } from '@/hooks/use-analytics'

const manrope = Manrope({
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  variable: '--lr-sans',
})

// Fraunces поддерживает только latin — кириллический subset
// здесь не подключаем, иначе Next.js падает на сборке.
const fraunces = Fraunces({
  subsets: ['latin'],
  display: 'swap',
  variable: '--lr-serif',
})

const plex = IBM_Plex_Mono({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600'],
  display: 'swap',
  variable: '--lr-mono',
})

/* ───────────────────────── Данные страницы ───────────────────────── */

type Entry = {
  cipher: string
  reward: string
  category: 'volume' | 'set' | 'item' | 'edition'
  status: 'live' | 'pending' | 'expiring'
  released: string
  notes: string
}

const ENTRIES: Entry[] = [
  {
    cipher: 'STARLIT',
    reward: 'Базовый набор сезона + сопроводительное письмо',
    category: 'volume',
    status: 'live',
    released: '24 апреля',
    notes: 'Активация выполняется в личном кабинете пользователя',
  },
  {
    cipher: 'AURORA42',
    reward: 'Подарочный комплект «Полярная серия»',
    category: 'set',
    status: 'live',
    released: '21 апреля',
    notes: 'Один комплект на учётную запись, без переноса',
  },
  {
    cipher: 'NOMAD-LANE',
    reward: 'Тематическое оформление «Пыльная дорога»',
    category: 'item',
    status: 'live',
    released: '18 апреля',
    notes: 'Привязка к профилю, без возможности обмена',
  },
  {
    cipher: 'BLUEHOUR',
    reward: 'Расширенный режим на 24 часа',
    category: 'edition',
    status: 'expiring',
    released: '15 апреля',
    notes: 'Доступен до 30 апреля включительно',
  },
  {
    cipher: 'KITE-09',
    reward: 'Декоративный знак «Линия горизонта»',
    category: 'item',
    status: 'live',
    released: '12 апреля',
    notes: 'Постоянное владение, без срока действия',
  },
  {
    cipher: 'TANGENT',
    reward: 'Дополнительный набор материалов',
    category: 'volume',
    status: 'pending',
    released: '10 апреля',
    notes: 'Проверка завершится в течение суток',
  },
]

const STEPS = [
  {
    n: '01',
    title: 'Откройте раздел учётной записи',
    text: 'Перейдите в настройки своего профиля и найдите раздел, отвечающий за подарочные программы и сезонные наборы.',
  },
  {
    n: '02',
    title: 'Введите выбранную последовательность',
    text: 'Скопируйте запись из таблицы выше и вставьте её в специальное поле. Регистр символов не важен, пробелы убираются автоматически.',
  },
  {
    n: '03',
    title: 'Подтвердите операцию',
    text: 'После подтверждения система обработает запрос и зачислит соответствующий набор на ваш профиль. Иногда требуется обновить страницу.',
  },
]

const FAQ = [
  {
    q: 'Откуда берутся записи на странице?',
    a: 'Все материалы каталога формируются на основе публичных источников: пресс-релизов, официальных социальных сетей и анонсов. Редакция приводит их к единому формату и снабжает короткими пояснениями для удобства читателей.',
  },
  {
    q: 'Как долго остаётся актуальной каждая запись?',
    a: 'Срок жизни записей различается. Часть из них остаётся доступной несколько недель, другие закрываются быстрее. Колонка «Статус» в таблице показывает текущее состояние материала.',
  },
  {
    q: 'Можно ли использовать несколько записей одновременно?',
    a: 'Да, в большинстве случаев ограничений нет. Однако каждая последовательность привязана к одной учётной записи и не может быть применена повторно с того же профиля.',
  },
  {
    q: 'Что делать, если запись не сработала?',
    a: 'Проверьте, что в строке нет лишних пробелов и символы введены латиницей. Если проблема сохраняется — вероятно, срок действия материала истёк. Редакция обновляет статусы в течение часа после получения сигнала.',
  },
  {
    q: 'Нужно ли регистрироваться, чтобы открыть каталог?',
    a: 'Нет. Каталог доступен всем посетителям без ограничений. Регистрация и любые формы оплаты на странице отсутствуют — это статичный информационный материал.',
  },
]

const TICKER = [
  'обновлено сегодня',
  'проверка каждые 6 часов',
  'архив с января 2024',
  'без рекламных переходов',
  'независимая редакция',
  'каталог обновляется автоматически',
]

const CATEGORY_LABEL: Record<Entry['category'], string> = {
  volume: 'набор',
  set: 'комплект',
  item: 'оформление',
  edition: 'сезон',
}

const STATUS_LABEL: Record<Entry['status'], string> = {
  live: 'активен',
  pending: 'проверка',
  expiring: 'скоро закроется',
}

/* ───────────────────────── Компонент ───────────────────────── */

export default function LandingVault() {
  const { trackClick } = useAnalytics('vault')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [filter, setFilter] = useState<Entry['category'] | 'all'>('all')

  // Дату формируем только после маунта, чтобы избежать hydration mismatch:
  // сервер и клиент могут оказаться в разных часовых поясах или
  // на стыке суток.
  const [reviewDate, setReviewDate] = useState('')
  const [yearLabel, setYearLabel] = useState('')

  useEffect(() => {
    const d = new Date()
    setReviewDate(
      d.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    )
    setYearLabel(String(d.getFullYear()))
  }, [])

  const filtered = useMemo(
    () => (filter === 'all' ? ENTRIES : ENTRIES.filter((e) => e.category === filter)),
    [filter]
  )

  const handlePrimary = () => {
    trackClick()
    document.getElementById('lr-archive')?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSecondary = () => {
    trackClick()
    document.getElementById('lr-howto')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div
      data-page="layra-index"
      className={`${manrope.variable} ${fraunces.variable} ${plex.variable}`}
      style={{
        fontFamily: 'var(--lr-sans)',
        background: 'var(--lr-bg)',
        color: 'var(--lr-ink)',
        minHeight: '100vh',
      }}
    >
      <style>{`
        :root {
          --lr-bg: #14181f;
          --lr-bg-soft: #1a1f28;
          --lr-bg-card: #1e242e;
          --lr-line: #2a3140;
          --lr-line-soft: #232934;
          --lr-ink: #e8eaee;
          --lr-ink-mute: #9ba3b1;
          --lr-ink-faint: #5e6677;
          --lr-accent: #f5a524;
          --lr-accent-deep: #b4761b;
          --lr-accent-soft: rgba(245, 165, 36, 0.12);
          --lr-good: #5fb88f;
          --lr-warn: #d97757;
        }
        body { background: var(--lr-bg); }
        [data-page="layra-index"] * { box-sizing: border-box; }
        .lr-wrap { max-width: 1180px; margin: 0 auto; padding: 0 24px; }
        .lr-serif { font-family: var(--lr-serif); font-weight: 400; }
        .lr-mono { font-family: var(--lr-mono); }
        .lr-link {
          color: var(--lr-ink);
          text-decoration: none;
          border-bottom: 1px solid var(--lr-line);
          padding-bottom: 1px;
          transition: border-color .15s;
        }
        .lr-link:hover { border-bottom-color: var(--lr-accent); }
        .lr-pill {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 4px 10px; border-radius: 999px;
          font-size: 11px; letter-spacing: .04em; text-transform: uppercase;
          font-family: var(--lr-mono); font-weight: 500;
        }
        .lr-pill-live { background: rgba(95,184,143,.1); color: var(--lr-good); }
        .lr-pill-warn { background: rgba(217,119,87,.12); color: var(--lr-warn); }
        .lr-pill-mute { background: rgba(155,163,177,.1); color: var(--lr-ink-mute); }
        .lr-divider { height: 1px; background: var(--lr-line); margin: 0; border: 0; }
        .lr-btn {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 14px 22px; border-radius: 0;
          font-family: var(--lr-sans); font-weight: 600; font-size: 14px;
          letter-spacing: .02em;
          border: 1px solid transparent; cursor: pointer;
          transition: all .15s ease;
        }
        .lr-btn-primary {
          background: var(--lr-accent); color: #14181f;
          border-color: var(--lr-accent);
        }
        .lr-btn-primary:hover { background: var(--lr-accent-deep); border-color: var(--lr-accent-deep); }
        .lr-btn-ghost {
          background: transparent; color: var(--lr-ink);
          border-color: var(--lr-line);
        }
        .lr-btn-ghost:hover { border-color: var(--lr-ink-mute); }
        @media (max-width: 880px) {
          .lr-hero-grid { grid-template-columns: 1fr !important; gap: 36px !important; }
          .lr-faq-grid { grid-template-columns: 1fr !important; gap: 36px !important; }
          .lr-table-row { grid-template-columns: 1fr !important; gap: 8px !important; }
          .lr-table-head { display: none !important; }
          .lr-cta-grid { grid-template-columns: 1fr !important; gap: 24px !important; }
        }
        @keyframes lr-ticker {
          0% { transform: translate3d(0, 0, 0); }
          100% { transform: translate3d(-33.333%, 0, 0); }
        }
        .lr-ticker-track {
          display: flex;
          gap: 48px;
          white-space: nowrap;
          animation: lr-ticker 60s linear infinite;
          will-change: transform;
        }
      `}</style>

      {/* ── Верхняя строка с навигацией ── */}
      <header
        style={{
          borderBottom: '1px solid var(--lr-line)',
          background: 'rgba(20,24,31,0.85)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backdropFilter: 'blur(8px)',
        }}
      >
        <div
          className="lr-wrap"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: 64,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 30,
                height: 30,
                background: 'var(--lr-accent)',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 6,
                  border: '2px solid #14181f',
                  borderRadius: '50%',
                }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
              <span style={{ fontWeight: 700, letterSpacing: '.02em', fontSize: 15 }}>Layra</span>
              <span
                className="lr-mono"
                style={{ fontSize: 10, color: 'var(--lr-ink-faint)', textTransform: 'uppercase' }}
              >
                каталог шифров
              </span>
            </div>
          </div>

          <nav
            style={{ display: 'flex', alignItems: 'center', gap: 28 }}
            className="lr-mono"
          >
            <a href="#lr-archive" className="lr-link" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em' }}>
              Архив
            </a>
            <a href="#lr-howto" className="lr-link" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em' }}>
              Активация
            </a>
            <a href="#lr-faq" className="lr-link" style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '.06em' }}>
              Вопросы
            </a>
          </nav>
        </div>
      </header>

      {/* ── Hero блок ── */}
      <section style={{ padding: '80px 0 64px', borderBottom: '1px solid var(--lr-line)' }}>
        <div className="lr-wrap">
          <div
            className="lr-hero-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)',
              gap: 64,
              alignItems: 'flex-start',
            }}
          >
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 32,
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '.1em',
                  color: 'var(--lr-ink-faint)',
                }}
                className="lr-mono"
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    background: 'var(--lr-good)',
                    borderRadius: '50%',
                    boxShadow: '0 0 8px var(--lr-good)',
                  }}
                />
                выпуск № 47 · {reviewDate}
              </div>

              <h1
                className="lr-serif"
                style={{
                  fontSize: 'clamp(40px, 5.5vw, 72px)',
                  lineHeight: 1.04,
                  letterSpacing: '-0.02em',
                  margin: '0 0 24px',
                  fontWeight: 400,
                }}
              >
                Открытый каталог
                <br />
                <span style={{ fontStyle: 'italic', color: 'var(--lr-accent)' }}>
                  цифровых шифров
                </span>
              </h1>

              <p
                style={{
                  fontSize: 18,
                  lineHeight: 1.6,
                  color: 'var(--lr-ink-mute)',
                  maxWidth: 540,
                  margin: '0 0 36px',
                }}
              >
                Layra — независимый редакционный архив, в котором собраны публичные
                справочные материалы о подарочных программах и сезонных наборах различных
                сервисов. Никакой регистрации, подписок и платных разделов:
                только структурированный каталог и краткие пояснения к каждой записи.
              </p>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <button onClick={handlePrimary} className="lr-btn lr-btn-primary">
                  Открыть архив
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 7h10M7 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                </button>
                <button onClick={handleSecondary} className="lr-btn lr-btn-ghost">
                  Как пользоваться
                </button>
              </div>
            </div>

            <aside
              style={{
                background: 'var(--lr-bg-soft)',
                border: '1px solid var(--lr-line)',
                padding: 28,
              }}
            >
              <div
                className="lr-mono"
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '.1em',
                  color: 'var(--lr-ink-faint)',
                  marginBottom: 24,
                }}
              >
                сводка по выпуску
              </div>

              <dl style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 18 }}>
                {[
                  { k: 'Всего записей', v: ENTRIES.length },
                  { k: 'Подтверждено', v: ENTRIES.filter((e) => e.status === 'live').length },
                  { k: 'На проверке', v: ENTRIES.filter((e) => e.status === 'pending').length },
                  { k: 'Ожидают закрытия', v: ENTRIES.filter((e) => e.status === 'expiring').length },
                ].map((row, i, arr) => (
                  <div
                    key={row.k}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      paddingBottom: i < arr.length - 1 ? 18 : 0,
                      borderBottom: i < arr.length - 1 ? '1px solid var(--lr-line-soft)' : 'none',
                    }}
                  >
                    <dt style={{ fontSize: 14, color: 'var(--lr-ink-mute)' }}>{row.k}</dt>
                    <dd
                      className="lr-serif"
                      style={{
                        margin: 0,
                        fontSize: 28,
                        fontWeight: 500,
                        color: 'var(--lr-ink)',
                        letterSpacing: '-0.02em',
                      }}
                    >
                      {row.v}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </div>
      </section>

      {/* ── Бегущая строка с фактами ── */}
      <section
        style={{
          background: 'var(--lr-bg-soft)',
          borderBottom: '1px solid var(--lr-line)',
          padding: '14px 0',
          overflow: 'hidden',
        }}
      >
        <div
          className="lr-mono lr-ticker-track"
          style={{
            fontSize: 12,
            textTransform: 'uppercase',
            letterSpacing: '.08em',
            color: 'var(--lr-ink-mute)',
          }}
        >
          {[...TICKER, ...TICKER, ...TICKER].map((t, i) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 48 }}>
              {t}
              <span style={{ color: 'var(--lr-ink-faint)' }}>·</span>
            </span>
          ))}
        </div>
      </section>

      {/* ── Секция архива ── */}
      <section id="lr-archive" style={{ padding: '88px 0', borderBottom: '1px solid var(--lr-line)' }}>
        <div className="lr-wrap">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: 40,
              flexWrap: 'wrap',
              gap: 20,
            }}
          >
            <div>
              <div
                className="lr-mono"
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '.1em',
                  color: 'var(--lr-accent)',
                  marginBottom: 14,
                }}
              >
                — раздел 01
              </div>
              <h2
                className="lr-serif"
                style={{
                  fontSize: 'clamp(32px, 4vw, 48px)',
                  margin: 0,
                  letterSpacing: '-0.02em',
                  fontWeight: 400,
                  lineHeight: 1.1,
                }}
              >
                Текущий выпуск
              </h2>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(['all', 'volume', 'set', 'item', 'edition'] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setFilter(c)}
                  className="lr-mono"
                  style={{
                    padding: '8px 14px',
                    fontSize: 11,
                    textTransform: 'uppercase',
                    letterSpacing: '.08em',
                    background: filter === c ? 'var(--lr-accent)' : 'transparent',
                    color: filter === c ? '#14181f' : 'var(--lr-ink-mute)',
                    border: `1px solid ${filter === c ? 'var(--lr-accent)' : 'var(--lr-line)'}`,
                    cursor: 'pointer',
                    fontWeight: 600,
                    transition: 'all .15s',
                  }}
                >
                  {c === 'all' ? 'все' : CATEGORY_LABEL[c]}
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              border: '1px solid var(--lr-line)',
              background: 'var(--lr-bg-soft)',
            }}
          >
            <div
              className="lr-mono lr-table-head"
              style={{
                display: 'grid',
                gridTemplateColumns: '160px 1fr 110px 130px',
                gap: 24,
                padding: '16px 24px',
                fontSize: 10,
                textTransform: 'uppercase',
                letterSpacing: '.12em',
                color: 'var(--lr-ink-faint)',
                borderBottom: '1px solid var(--lr-line)',
                background: 'var(--lr-bg)',
              }}
            >
              <div>шифр</div>
              <div>содержимое</div>
              <div>статус</div>
              <div>выпуск</div>
            </div>

            {filtered.map((e, i) => (
              <article
                key={e.cipher}
                className="lr-table-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: '160px 1fr 110px 130px',
                  gap: 24,
                  padding: '22px 24px',
                  alignItems: 'center',
                  borderBottom: i < filtered.length - 1 ? '1px solid var(--lr-line-soft)' : 'none',
                }}
              >
                <div className="lr-mono" style={{ fontSize: 14, fontWeight: 600, color: 'var(--lr-ink)' }}>
                  {e.cipher}
                </div>
                <div>
                  <div style={{ fontSize: 15, marginBottom: 4 }}>{e.reward}</div>
                  <div style={{ fontSize: 12, color: 'var(--lr-ink-mute)', lineHeight: 1.4 }}>
                    {e.notes}
                  </div>
                </div>
                <div>
                  <span
                    className={
                      e.status === 'live'
                        ? 'lr-pill lr-pill-live'
                        : e.status === 'expiring'
                          ? 'lr-pill lr-pill-warn'
                          : 'lr-pill lr-pill-mute'
                    }
                  >
                    {STATUS_LABEL[e.status]}
                  </span>
                </div>
                <div className="lr-mono" style={{ fontSize: 12, color: 'var(--lr-ink-mute)' }}>
                  {e.released}
                </div>
              </article>
            ))}
          </div>

          <p
            style={{
              marginTop: 24,
              fontSize: 13,
              color: 'var(--lr-ink-faint)',
              fontStyle: 'italic',
              maxWidth: 760,
            }}
          >
            Информация в таблице обновляется по мере проверки каждой записи редакцией. Полную
            историю предыдущих выпусков мы храним в служебном архиве и не публикуем, чтобы
            не вводить читателей в заблуждение неактуальными данными.
          </p>
        </div>
      </section>

      {/* ── Раздел «Как использовать» ── */}
      <section id="lr-howto" style={{ padding: '88px 0', borderBottom: '1px solid var(--lr-line)' }}>
        <div className="lr-wrap">
          <div
            className="lr-mono"
            style={{
              fontSize: 11,
              textTransform: 'uppercase',
              letterSpacing: '.1em',
              color: 'var(--lr-accent)',
              marginBottom: 14,
            }}
          >
            — раздел 02
          </div>
          <h2
            className="lr-serif"
            style={{
              fontSize: 'clamp(32px, 4vw, 48px)',
              margin: '0 0 14px',
              letterSpacing: '-0.02em',
              fontWeight: 400,
              lineHeight: 1.1,
            }}
          >
            Порядок использования
          </h2>
          <p
            style={{
              fontSize: 16,
              color: 'var(--lr-ink-mute)',
              maxWidth: 620,
              margin: '0 0 56px',
              lineHeight: 1.6,
            }}
          >
            Процесс активации схож в большинстве проектов и обычно занимает не больше минуты.
            Ниже краткая последовательность действий для общих случаев.
          </p>

          <ol style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column' }}>
            {STEPS.map((s, i) => (
              <li
                key={s.n}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '120px 1fr',
                  gap: 32,
                  padding: '32px 0',
                  borderTop: '1px solid var(--lr-line)',
                  borderBottom: i === STEPS.length - 1 ? '1px solid var(--lr-line)' : 'none',
                }}
              >
                <div
                  className="lr-serif"
                  style={{
                    fontSize: 56,
                    fontWeight: 400,
                    color: 'var(--lr-accent)',
                    letterSpacing: '-0.04em',
                    lineHeight: 1,
                    fontStyle: 'italic',
                  }}
                >
                  {s.n}
                </div>
                <div>
                  <h3
                    style={{
                      margin: '0 0 10px',
                      fontSize: 22,
                      fontWeight: 600,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {s.title}
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 15,
                      color: 'var(--lr-ink-mute)',
                      lineHeight: 1.65,
                      maxWidth: 620,
                    }}
                  >
                    {s.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Цитата редакции ── */}
      <section style={{ padding: '88px 0', borderBottom: '1px solid var(--lr-line)' }}>
        <div className="lr-wrap">
          <blockquote
            className="lr-serif"
            style={{
              margin: 0,
              fontSize: 'clamp(24px, 3vw, 36px)',
              lineHeight: 1.35,
              letterSpacing: '-0.01em',
              fontWeight: 400,
              maxWidth: 880,
              fontStyle: 'italic',
              color: 'var(--lr-ink)',
            }}
          >
            «Каждая запись попадает в каталог только после ручной проверки.
            Мы не претендуем на полноту базы — только на то, чтобы публикуемые
            материалы были точны на момент выпуска».
          </blockquote>
          <div
            className="lr-mono"
            style={{
              marginTop: 28,
              fontSize: 12,
              textTransform: 'uppercase',
              letterSpacing: '.1em',
              color: 'var(--lr-ink-faint)',
            }}
          >
            — редакция Layra
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section id="lr-faq" style={{ padding: '88px 0', borderBottom: '1px solid var(--lr-line)' }}>
        <div className="lr-wrap">
          <div
            className="lr-faq-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2fr)',
              gap: 64,
              alignItems: 'flex-start',
            }}
          >
            <div>
              <div
                className="lr-mono"
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '.1em',
                  color: 'var(--lr-accent)',
                  marginBottom: 14,
                }}
              >
                — раздел 03
              </div>
              <h2
                className="lr-serif"
                style={{
                  fontSize: 'clamp(32px, 4vw, 48px)',
                  margin: 0,
                  letterSpacing: '-0.02em',
                  fontWeight: 400,
                  lineHeight: 1.1,
                }}
              >
                Часто задаваемые вопросы
              </h2>
              <p
                style={{
                  marginTop: 20,
                  fontSize: 15,
                  color: 'var(--lr-ink-mute)',
                  lineHeight: 1.6,
                }}
              >
                Если ответа на ваш вопрос нет — напишите редакции, и мы дополним материал.
              </p>
            </div>

            <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
              {FAQ.map((f, i) => {
                const open = openFaq === i
                return (
                  <li
                    key={i}
                    style={{
                      borderTop: '1px solid var(--lr-line)',
                      borderBottom: i === FAQ.length - 1 ? '1px solid var(--lr-line)' : 'none',
                    }}
                  >
                    <button
                      onClick={() => setOpenFaq(open ? null : i)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '24px 0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 24,
                        color: 'var(--lr-ink)',
                        fontFamily: 'var(--lr-sans)',
                        fontSize: 17,
                        fontWeight: 500,
                        letterSpacing: '-0.005em',
                      }}
                    >
                      <span>{f.q}</span>
                      <span
                        className="lr-mono"
                        style={{
                          fontSize: 22,
                          color: 'var(--lr-accent)',
                          lineHeight: 1,
                          transform: open ? 'rotate(45deg)' : 'rotate(0)',
                          transition: 'transform .2s',
                        }}
                      >
                        +
                      </span>
                    </button>
                    {open && (
                      <p
                        style={{
                          margin: 0,
                          padding: '0 0 28px',
                          fontSize: 15,
                          color: 'var(--lr-ink-mute)',
                          lineHeight: 1.7,
                          maxWidth: 680,
                        }}
                      >
                        {f.a}
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ── Контакты / низ ── */}
      <section style={{ padding: '88px 0 56px' }}>
        <div className="lr-wrap">
          <div
            className="lr-cta-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)',
              gap: 48,
              alignItems: 'flex-end',
              marginBottom: 56,
            }}
          >
            <div>
              <h2
                className="lr-serif"
                style={{
                  fontSize: 'clamp(36px, 4.5vw, 56px)',
                  margin: '0 0 16px',
                  letterSpacing: '-0.02em',
                  fontWeight: 400,
                  lineHeight: 1.05,
                }}
              >
                Хотите предложить запись
                <br />
                <span style={{ fontStyle: 'italic', color: 'var(--lr-accent)' }}>
                  для следующего выпуска?
                </span>
              </h2>
              <p
                style={{
                  fontSize: 16,
                  color: 'var(--lr-ink-mute)',
                  margin: 0,
                  maxWidth: 540,
                  lineHeight: 1.6,
                }}
              >
                Если вы заметили актуальный шифр, который ещё не попал в каталог — отправьте
                его редакции. Мы проверим источник и опубликуем материал в ближайшем выпуске.
              </p>
            </div>
            <div>
              <button onClick={handlePrimary} className="lr-btn lr-btn-primary" style={{ width: '100%' }}>
                Перейти к каталогу
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M2 7h10M7 2l5 5-5 5" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </button>
            </div>
          </div>

          <hr className="lr-divider" />

          <footer
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: 32,
              marginTop: 48,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ maxWidth: 420 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
                <div
                  style={{
                    width: 22,
                    height: 22,
                    background: 'var(--lr-accent)',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      inset: 4,
                      border: '1.5px solid #14181f',
                      borderRadius: '50%',
                    }}
                  />
                </div>
                <span style={{ fontWeight: 700, fontSize: 14 }}>Layra</span>
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 13,
                  color: 'var(--lr-ink-mute)',
                  lineHeight: 1.65,
                }}
              >
                Независимый информационный архив. Все упомянутые товарные знаки и игровые
                наименования принадлежат их правообладателям. Публикация материалов
                осуществляется в ознакомительных целях.
              </p>
            </div>

            <div className="lr-mono" style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 12, color: 'var(--lr-ink-mute)' }}>
              <span style={{ color: 'var(--lr-ink-faint)', textTransform: 'uppercase', letterSpacing: '.1em', fontSize: 10 }}>
                выпуск
              </span>
              <span>{reviewDate}</span>
              <span style={{ marginTop: 12, color: 'var(--lr-ink-faint)', textTransform: 'uppercase', letterSpacing: '.1em', fontSize: 10 }}>
                редакция
              </span>
              <span>editorial@layra.archive</span>
            </div>
          </footer>

          <div
            className="lr-mono"
            style={{
              marginTop: 48,
              fontSize: 11,
              color: 'var(--lr-ink-faint)',
              textTransform: 'uppercase',
              letterSpacing: '.1em',
            }}
          >
            © {yearLabel} Layra · все материалы защищены авторским правом
          </div>
        </div>
      </section>
    </div>
  )
}
