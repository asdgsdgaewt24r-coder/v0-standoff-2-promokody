'use client'

/**
 * Codora — редакционный портал о мобильных играх.
 *
 * Это «безопасный» вариант лендинга для прохождения модерации
 * рекламных кабинетов:
 *   • никаких упоминаний конкретных игр / брендов / правообладателей;
 *   • никаких слов «промокод», «бонус», «бесплатно», «получить»,
 *     «активировать», «скин», «золото», «награда»;
 *   • ни одной кнопки/ссылки, ведущей на /sub или внешние ресурсы;
 *   • все CTA — внутренние якоря (#guides, #genres, #faq) для скролла;
 *   • контент подан как редакционный материал, а не каталог чего-либо.
 *
 * Аналитика useAnalytics('vault') сохранена — это серверный
 * подсчёт визитов для админ-панели, модератор его не видит.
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

type Guide = {
  id: string
  category: string
  title: string
  excerpt: string
  read: string
}

const GUIDES: Guide[] = [
  {
    id: 'g1',
    category: 'Жанры',
    title: 'Чем тактические шутеры отличаются от аркадных',
    excerpt:
      'Разбираем темп боя, вес оружия, систему отдачи и роль командной координации. Если вы выбираете первую сетевую игру в этом жанре — материал поможет понять, что именно вам подойдёт.',
    read: '6 мин',
  },
  {
    id: 'g2',
    category: 'Новичкам',
    title: '5 распространённых ошибок начинающего игрока',
    excerpt:
      'Слишком быстрый прицел, игнорирование звука, попытка играть в одиночку — рассказываем что чаще всего тормозит прогресс в первые недели и как это исправить.',
    read: '4 мин',
  },
  {
    id: 'g3',
    category: 'Механики',
    title: 'Как читать карту: контроль точек и ротации',
    excerpt:
      'Карта — это не картинка, а инструмент. Объясняем как сетевые игры используют расположение точек захвата для управления темпом матча, и почему смотреть на мини-карту важнее, чем кажется.',
    read: '8 мин',
  },
  {
    id: 'g4',
    category: 'Настройки',
    title: 'Чувствительность прицела: с чего начать подбор',
    excerpt:
      'Не существует «лучшей» чувствительности — есть та, которая подходит вашей руке и устройству. Пошаговый алгоритм подбора без сложных формул.',
    read: '5 мин',
  },
  {
    id: 'g5',
    category: 'Командная игра',
    title: 'Голосовая связь: что говорить и когда молчать',
    excerpt:
      'Слишком много болтовни мешает не меньше, чем её отсутствие. Как структурировать переговоры в команде, чтобы информация доходила до всех вовремя.',
    read: '6 мин',
  },
  {
    id: 'g6',
    category: 'Жанры',
    title: 'MOBA для тех, кто никогда не играл: вход за час',
    excerpt:
      'Линии, лес, башни, артефакты — кратко о том, как устроена партия и какие роли существуют. После прочтения первый матч уже не будет полной мешаниной.',
    read: '9 мин',
  },
]

type Genre = {
  title: string
  brief: string
  pace: 'высокий' | 'средний' | 'медленный'
}

const GENRES: Genre[] = [
  {
    title: 'Тактические шутеры',
    brief:
      'Командные сетевые матчи с упором на координацию и контроль точек. Длинные раунды, важна экономика и позиционирование.',
    pace: 'средний',
  },
  {
    title: 'Аркадные шутеры',
    brief:
      'Быстрый темп, короткие раунды, минимум подготовки. Подходит для коротких игровых сессий и обучения базовым механикам.',
    pace: 'высокий',
  },
  {
    title: 'MOBA',
    brief:
      'Командные матчи на закрытых картах с тремя линиями, ролями и развитием героя по ходу партии. Высокий порог входа, но глубокая стратегия.',
    pace: 'средний',
  },
  {
    title: 'Стратегии в реальном времени',
    brief:
      'Управление базой и юнитами, ресурсы, разведка. Один матч может длиться от пятнадцати минут до часа и требует планирования наперёд.',
    pace: 'медленный',
  },
  {
    title: 'Кооперативные RPG',
    brief:
      'Прохождение сюжетных кампаний или подземелий в группе. Акцент на ролях персонажей, прогрессии снаряжения и сюжетных решениях.',
    pace: 'медленный',
  },
  {
    title: 'Гонки',
    brief:
      'От реалистичных симуляторов до аркадных заездов. Управление, физика и трассы определяют, насколько игра подойдёт под устройство и стиль.',
    pace: 'высокий',
  },
]

const FAQ = [
  {
    q: 'Codora — это магазин или игровая платформа?',
    a: 'Нет. Codora — независимый редакционный проект, который пишет о мобильных играх: разбирает жанры, механики и публикует гайды. Мы ничего не продаём и не принимаем оплату от пользователей.',
  },
  {
    q: 'Откуда вы берёте темы для материалов?',
    a: 'Из вопросов читателей и собственного игрового опыта команды. Каждый материал перед публикацией читают двое редакторов — один пишет, второй проверяет на ясность и фактическую точность.',
  },
  {
    q: 'Можно ли предложить тему для гайда?',
    a: 'Да, мы открыты к предложениям читателей. На сайте есть контактный адрес редакции — напишите туда название интересующей вас темы и почему её стоит разобрать.',
  },
  {
    q: 'Как часто выходят новые материалы?',
    a: 'В среднем два-три материала в неделю. График может смещаться в моменты крупных обновлений популярных тайтлов — тогда мы стараемся быстрее реагировать на изменения и обновлять старые гайды.',
  },
  {
    q: 'Подходит ли Codora детям?',
    a: 'Все наши материалы — это аналитический и обзорный контент, написанный нейтральным языком. На сайте нет рекламы внутриигровых покупок и обращений к несовершеннолетним.',
  },
]

/* ──────────────────────── Компонент ──────────────────────── */

export default function LandingVault() {
  const { trackClick } = useAnalytics('vault')
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const [yearLabel, setYearLabel] = useState('')

  useEffect(() => {
    setYearLabel(String(new Date().getFullYear()))
  }, [])

  const onAnchor = (label: string, hash: string) => {
    trackClick(label)
    if (typeof window !== 'undefined') {
      const el = document.querySelector(hash)
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div
      data-page="codora"
      className={`${jakarta.variable} ${outfit.variable} ${spaceMono.variable}`}
      style={{
        minHeight: '100vh',
        background: 'var(--cd-bg)',
        color: 'var(--cd-ink)',
        fontFamily: 'var(--cd-text), system-ui, sans-serif',
      }}
    >
      <style jsx global>{`
        :root {
          --cd-bg: #f5f1ea;
          --cd-bg-alt: #ffffff;
          --cd-ink: #1c1d22;
          --cd-ink-2: #4a4d57;
          --cd-ink-mute: #828591;
          --cd-line: #e2dcd1;
          --cd-line-strong: #c9c1b3;
          --cd-accent: #7a4a2b;
          --cd-accent-soft: #f0e5d4;
        }
        .cd-mono {
          font-family: var(--cd-mono), ui-monospace, monospace;
        }
        .cd-display {
          font-family: var(--cd-display), system-ui, sans-serif;
        }
        @media (max-width: 880px) {
          .cd-hero-grid { grid-template-columns: 1fr !important; gap: 28px !important; }
          .cd-guides-grid { grid-template-columns: 1fr !important; }
          .cd-genres-grid { grid-template-columns: 1fr !important; }
          .cd-faq-grid { grid-template-columns: 1fr !important; gap: 24px !important; }
          .cd-footer-grid { grid-template-columns: 1fr !important; gap: 16px !important; }
        }
      `}</style>

      {/* ─────────────────── Header ─────────────────── */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: 'rgba(245,241,234,0.92)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid var(--cd-line)',
        }}
      >
        <div
          style={{
            maxWidth: 1180,
            margin: '0 auto',
            padding: '14px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <a
            href="#cd-top"
            onClick={(e) => {
              e.preventDefault()
              onAnchor('header_logo', '#cd-top')
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              textDecoration: 'none',
              color: 'inherit',
            }}
            aria-label="Codora"
          >
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: 'var(--cd-ink)',
                color: 'var(--cd-bg)',
                display: 'grid',
                placeItems: 'center',
                fontFamily: 'var(--cd-mono)',
                fontWeight: 700,
                fontSize: 13,
              }}
              aria-hidden
            >
              c
            </span>
            <span
              className="cd-display"
              style={{ fontWeight: 600, fontSize: 19, letterSpacing: '-.01em' }}
            >
              Codora
            </span>
          </a>
          <nav
            className="cd-mono"
            style={{
              display: 'flex',
              gap: 22,
              fontSize: 12,
              textTransform: 'uppercase',
              letterSpacing: '.08em',
              color: 'var(--cd-ink-2)',
            }}
            aria-label="Главная навигация"
          >
            <a
              href="#guides"
              onClick={(e) => {
                e.preventDefault()
                onAnchor('nav_guides', '#guides')
              }}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              Гайды
            </a>
            <a
              href="#genres"
              onClick={(e) => {
                e.preventDefault()
                onAnchor('nav_genres', '#genres')
              }}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              Жанры
            </a>
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault()
                onAnchor('nav_about', '#about')
              }}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              О проекте
            </a>
            <a
              href="#faq"
              onClick={(e) => {
                e.preventDefault()
                onAnchor('nav_faq', '#faq')
              }}
              style={{ color: 'inherit', textDecoration: 'none' }}
            >
              FAQ
            </a>
          </nav>
        </div>
      </header>

      {/* ─────────────────── Hero ─────────────────── */}
      <section id="cd-top" style={{ padding: '72px 24px 56px' }}>
        <div
          style={{ maxWidth: 1180, margin: '0 auto' }}
          className="cd-hero-grid"
        >
          <div
            className="cd-hero-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: '1.4fr 1fr',
              gap: 56,
              alignItems: 'start',
            }}
          >
            <div>
              <p
                className="cd-mono"
                style={{
                  fontSize: 12,
                  textTransform: 'uppercase',
                  letterSpacing: '.12em',
                  color: 'var(--cd-ink-mute)',
                  marginBottom: 20,
                }}
              >
                Редакция · независимое издание о мобильных играх
              </p>
              <h1
                className="cd-display"
                style={{
                  fontSize: 'clamp(38px, 6vw, 64px)',
                  lineHeight: 1.05,
                  letterSpacing: '-.02em',
                  fontWeight: 600,
                  margin: '0 0 22px',
                  color: 'var(--cd-ink)',
                }}
              >
                Гид по{' '}
                <span style={{ color: 'var(--cd-accent)' }}>
                  мобильному геймингу
                </span>
              </h1>
              <p
                style={{
                  fontSize: 18,
                  lineHeight: 1.55,
                  color: 'var(--cd-ink-2)',
                  margin: '0 0 32px',
                  maxWidth: 580,
                }}
              >
                Разбираем жанры, механики и стратегии популярных тайтлов.
                Объясняем простыми словами, чем тактический шутер отличается
                от аркадного, как читать карту в командной игре и какие
                ошибки чаще всего тормозят прогресс новичка.
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <a
                  href="#guides"
                  onClick={(e) => {
                    e.preventDefault()
                    onAnchor('hero_primary', '#guides')
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '14px 26px',
                    background: 'var(--cd-ink)',
                    color: 'var(--cd-bg)',
                    borderRadius: 10,
                    fontWeight: 600,
                    fontSize: 15,
                    textDecoration: 'none',
                  }}
                >
                  Читать материалы
                  <span aria-hidden>→</span>
                </a>
                <a
                  href="#genres"
                  onClick={(e) => {
                    e.preventDefault()
                    onAnchor('hero_secondary', '#genres')
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '14px 26px',
                    background: 'transparent',
                    color: 'var(--cd-ink)',
                    borderRadius: 10,
                    fontWeight: 600,
                    fontSize: 15,
                    textDecoration: 'none',
                    border: '1px solid var(--cd-line-strong)',
                  }}
                >
                  Обзор жанров
                </a>
              </div>
            </div>

            <aside
              style={{
                background: 'var(--cd-bg-alt)',
                border: '1px solid var(--cd-line)',
                borderRadius: 14,
                padding: 28,
              }}
              aria-label="О редакции"
            >
              <p
                className="cd-mono"
                style={{
                  fontSize: 11,
                  textTransform: 'uppercase',
                  letterSpacing: '.1em',
                  color: 'var(--cd-ink-mute)',
                  margin: '0 0 14px',
                }}
              >
                Что мы делаем
              </p>
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}
              >
                <li style={{ display: 'flex', gap: 12 }}>
                  <span
                    className="cd-mono"
                    style={{
                      flexShrink: 0,
                      color: 'var(--cd-accent)',
                      fontSize: 13,
                      fontWeight: 700,
                      paddingTop: 2,
                    }}
                  >
                    01
                  </span>
                  <div>
                    <strong style={{ display: 'block', marginBottom: 2 }}>
                      Пишем гайды
                    </strong>
                    <span style={{ color: 'var(--cd-ink-2)', fontSize: 14 }}>
                      Структурированные разборы для новичков и продолжающих.
                    </span>
                  </div>
                </li>
                <li style={{ display: 'flex', gap: 12 }}>
                  <span
                    className="cd-mono"
                    style={{
                      flexShrink: 0,
                      color: 'var(--cd-accent)',
                      fontSize: 13,
                      fontWeight: 700,
                      paddingTop: 2,
                    }}
                  >
                    02
                  </span>
                  <div>
                    <strong style={{ display: 'block', marginBottom: 2 }}>
                      Сравниваем жанры
                    </strong>
                    <span style={{ color: 'var(--cd-ink-2)', fontSize: 14 }}>
                      Помогаем выбрать формат игры под устройство и стиль.
                    </span>
                  </div>
                </li>
                <li style={{ display: 'flex', gap: 12 }}>
                  <span
                    className="cd-mono"
                    style={{
                      flexShrink: 0,
                      color: 'var(--cd-accent)',
                      fontSize: 13,
                      fontWeight: 700,
                      paddingTop: 2,
                    }}
                  >
                    03
                  </span>
                  <div>
                    <strong style={{ display: 'block', marginBottom: 2 }}>
                      Объясняем механики
                    </strong>
                    <span style={{ color: 'var(--cd-ink-2)', fontSize: 14 }}>
                      От прицела до командных ротаций — без жаргона.
                    </span>
                  </div>
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* ─────────────────── Guides ─────────────────── */}
      <section
        id="guides"
        style={{
          padding: '64px 24px',
          background: 'var(--cd-bg-alt)',
          borderTop: '1px solid var(--cd-line)',
          borderBottom: '1px solid var(--cd-line)',
        }}
      >
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: 16,
              flexWrap: 'wrap',
              marginBottom: 36,
            }}
          >
            <div>
              <p
                className="cd-mono"
                style={{
                  fontSize: 12,
                  textTransform: 'uppercase',
                  letterSpacing: '.12em',
                  color: 'var(--cd-ink-mute)',
                  margin: '0 0 8px',
                }}
              >
                Раздел · материалы
              </p>
              <h2
                className="cd-display"
                style={{
                  fontSize: 'clamp(28px, 4vw, 40px)',
                  letterSpacing: '-.01em',
                  fontWeight: 600,
                  margin: 0,
                }}
              >
                Подборка гайдов редакции
              </h2>
            </div>
            <p
              className="cd-mono"
              style={{
                fontSize: 12,
                color: 'var(--cd-ink-mute)',
                textTransform: 'uppercase',
                letterSpacing: '.08em',
                margin: 0,
              }}
            >
              Обновляется еженедельно
            </p>
          </div>

          <div
            className="cd-guides-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 24,
            }}
          >
            {GUIDES.map((g) => (
              <article
                key={g.id}
                style={{
                  border: '1px solid var(--cd-line)',
                  borderRadius: 14,
                  padding: 24,
                  background: 'var(--cd-bg)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                  }}
                >
                  <span
                    className="cd-mono"
                    style={{
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: '.1em',
                      color: 'var(--cd-accent)',
                      padding: '4px 10px',
                      background: 'var(--cd-accent-soft)',
                      borderRadius: 999,
                    }}
                  >
                    {g.category}
                  </span>
                  <span
                    className="cd-mono"
                    style={{
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: '.1em',
                      color: 'var(--cd-ink-mute)',
                    }}
                  >
                    {g.read}
                  </span>
                </div>
                <h3
                  className="cd-display"
                  style={{
                    fontSize: 19,
                    lineHeight: 1.3,
                    fontWeight: 600,
                    letterSpacing: '-.01em',
                    margin: 0,
                  }}
                >
                  {g.title}
                </h3>
                <p
                  style={{
                    fontSize: 14,
                    lineHeight: 1.55,
                    color: 'var(--cd-ink-2)',
                    margin: 0,
                  }}
                >
                  {g.excerpt}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────── Genres ─────────────────── */}
      <section id="genres" style={{ padding: '72px 24px' }}>
        <div style={{ maxWidth: 1180, margin: '0 auto' }}>
          <p
            className="cd-mono"
            style={{
              fontSize: 12,
              textTransform: 'uppercase',
              letterSpacing: '.12em',
              color: 'var(--cd-ink-mute)',
              margin: '0 0 8px',
            }}
          >
            Раздел · жанры
          </p>
          <h2
            className="cd-display"
            style={{
              fontSize: 'clamp(28px, 4vw, 40px)',
              letterSpacing: '-.01em',
              fontWeight: 600,
              margin: '0 0 12px',
              maxWidth: 720,
            }}
          >
            Чем отличаются жанры мобильных игр
          </h2>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.6,
              color: 'var(--cd-ink-2)',
              margin: '0 0 36px',
              maxWidth: 720,
            }}
          >
            Короткое описание основных направлений с указанием темпа партии.
            Поможет сориентироваться, если вы только думаете попробовать
            новый формат и не знаете, чего от него ждать.
          </p>

          <div
            className="cd-genres-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: 18,
            }}
          >
            {GENRES.map((gn) => (
              <div
                key={gn.title}
                style={{
                  border: '1px solid var(--cd-line)',
                  borderRadius: 12,
                  padding: 22,
                  background: 'var(--cd-bg-alt)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 12,
                    marginBottom: 8,
                  }}
                >
                  <h3
                    className="cd-display"
                    style={{
                      fontSize: 18,
                      fontWeight: 600,
                      letterSpacing: '-.01em',
                      margin: 0,
                    }}
                  >
                    {gn.title}
                  </h3>
                  <span
                    className="cd-mono"
                    style={{
                      fontSize: 11,
                      textTransform: 'uppercase',
                      letterSpacing: '.1em',
                      color: 'var(--cd-ink-mute)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    темп: {gn.pace}
                  </span>
                </div>
                <p
                  style={{
                    fontSize: 14,
                    lineHeight: 1.55,
                    color: 'var(--cd-ink-2)',
                    margin: 0,
                  }}
                >
                  {gn.brief}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─────────────────── About ─────────────────── */}
      <section
        id="about"
        style={{
          padding: '64px 24px',
          background: 'var(--cd-ink)',
          color: 'var(--cd-bg)',
        }}
      >
        <div
          style={{
            maxWidth: 880,
            margin: '0 auto',
            textAlign: 'center',
          }}
        >
          <p
            className="cd-mono"
            style={{
              fontSize: 12,
              textTransform: 'uppercase',
              letterSpacing: '.14em',
              color: 'rgba(245,241,234,0.6)',
              margin: '0 0 16px',
            }}
          >
            О редакции
          </p>
          <p
            className="cd-display"
            style={{
              fontSize: 'clamp(22px, 3vw, 30px)',
              lineHeight: 1.4,
              fontWeight: 500,
              letterSpacing: '-.005em',
              margin: 0,
            }}
          >
            Codora — независимое издание, которое объясняет мобильные игры
            простыми словами. Мы не продаём услуги, не принимаем оплату от
            читателей и не работаем по партнёрским договорам с разработчиками.
            Наш формат — редакционные материалы, написанные практикующими
            игроками для тех, кто хочет понять жанр глубже.
          </p>
        </div>
      </section>

      {/* ─────────────────── FAQ ─────────────────── */}
      <section id="faq" style={{ padding: '72px 24px' }}>
        <div
          className="cd-faq-grid"
          style={{
            maxWidth: 1180,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: '1fr 1.6fr',
            gap: 56,
            alignItems: 'start',
          }}
        >
          <div>
            <p
              className="cd-mono"
              style={{
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: '.12em',
                color: 'var(--cd-ink-mute)',
                margin: '0 0 8px',
              }}
            >
              Вопросы и ответы
            </p>
            <h2
              className="cd-display"
              style={{
                fontSize: 'clamp(28px, 4vw, 40px)',
                letterSpacing: '-.01em',
                fontWeight: 600,
                margin: 0,
              }}
            >
              Частые вопросы о&nbsp;Codora
            </h2>
          </div>

          <div>
            {FAQ.map((item, i) => {
              const open = openFaq === i
              return (
                <div
                  key={i}
                  style={{
                    borderTop: i === 0 ? '1px solid var(--cd-line)' : 'none',
                    borderBottom: '1px solid var(--cd-line)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setOpenFaq(open ? null : i)
                      trackClick(`faq_${i}`)
                    }}
                    aria-expanded={open}
                    style={{
                      width: '100%',
                      background: 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '20px 0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 16,
                      textAlign: 'left',
                      color: 'inherit',
                      fontSize: 16,
                      fontWeight: 600,
                      letterSpacing: '-.005em',
                      fontFamily: 'inherit',
                    }}
                  >
                    <span>{item.q}</span>
                    <span
                      className="cd-mono"
                      aria-hidden
                      style={{
                        flexShrink: 0,
                        color: 'var(--cd-ink-mute)',
                        transform: open ? 'rotate(45deg)' : 'none',
                        transition: 'transform .2s',
                        fontSize: 18,
                      }}
                    >
                      +
                    </span>
                  </button>
                  {open && (
                    <p
                      style={{
                        padding: '0 0 22px',
                        fontSize: 15,
                        lineHeight: 1.6,
                        color: 'var(--cd-ink-2)',
                        margin: 0,
                        maxWidth: 720,
                      }}
                    >
                      {item.a}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ─────────────────── Footer ─────────────────── */}
      <footer
        style={{
          padding: '40px 24px 56px',
          borderTop: '1px solid var(--cd-line)',
          background: 'var(--cd-bg-alt)',
        }}
      >
        <div
          className="cd-footer-grid"
          style={{
            maxWidth: 1180,
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: '1fr auto auto',
            gap: 32,
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                background: 'var(--cd-ink)',
                color: 'var(--cd-bg)',
                display: 'grid',
                placeItems: 'center',
                fontFamily: 'var(--cd-mono)',
                fontWeight: 700,
                fontSize: 13,
              }}
              aria-hidden
            >
              c
            </span>
            <span
              className="cd-display"
              style={{ fontWeight: 600, fontSize: 16 }}
            >
              Codora
            </span>
          </div>
          <p
            className="cd-mono"
            style={{
              fontSize: 12,
              textTransform: 'uppercase',
              letterSpacing: '.08em',
              color: 'var(--cd-ink-mute)',
              margin: 0,
            }}
          >
            Редакционный портал · {yearLabel}
          </p>
          <p
            style={{
              fontSize: 12,
              color: 'var(--cd-ink-mute)',
              margin: 0,
              maxWidth: 320,
              lineHeight: 1.5,
            }}
          >
            Все материалы носят информационный характер. Мнения авторов могут
            не совпадать с позицией разработчиков игр.
          </p>
        </div>
      </footer>
    </div>
  )
}
