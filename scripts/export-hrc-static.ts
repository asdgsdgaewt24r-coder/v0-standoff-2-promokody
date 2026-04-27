/**
 * Static HTML/CSS/JS exporter for the FRAG / lrnl.ru landing.
 *
 * Reads promo-codes and guides from existing TypeScript modules, then
 * emits a fully static dark-themed gaming portal into ./export/.
 * No runtime dependencies — drop the folder onto any server.
 *
 * Usage:
 *   pnpm exec tsx scripts/export-hrc-static.ts
 *
 * Brand: FRAG — short, gaming-native, anglo-russian.
 * Domain: lrnl.ru.
 * Structure: Home + Promo + Guides (no news — they age too fast).
 * Design: dark neon gaming aesthetic, Standoff 2 orange + cyan glow.
 */

import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  PROMO_CODES as promoCodes,
  CATEGORIES as PROMO_CATEGORIES,
  RARITIES as PROMO_RARITIES,
} from '../lib/hrc-content/promo-codes.ts'
import { GUIDES as guides, TOPICS, DIFFICULTIES } from '../lib/hrc-content/guides.ts'

// ---------------------------------------------------------------------------
//  Paths
// ---------------------------------------------------------------------------
const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..', 'export')

if (existsSync(ROOT)) rmSync(ROOT, { recursive: true, force: true })
mkdirSync(ROOT, { recursive: true })
mkdirSync(join(ROOT, 'assets'), { recursive: true })

// ---------------------------------------------------------------------------
//  Site config
// ---------------------------------------------------------------------------
const SITE = {
  name: 'FRAG',
  domain: 'lrnl.ru',
  tagline: 'Промокоды и тактики Standoff 2',
  description:
    'FRAG — независимый портал по Standoff 2. Рабочие промокоды на голду, кейсы и скины, а также гайды по экономике, прицелу и тактикам на картах Sandstone, Province, Sakura.',
  email: 'team@lrnl.ru',
}

const NAV = [
  { href: '/', label: 'Главная' },
  { href: '/promo/', label: 'Промокоды' },
  { href: '/guides/', label: 'Гайды' },
  { href: '/about/', label: 'О проекте' },
  { href: '/faq/', label: 'FAQ' },
]

// ---------------------------------------------------------------------------
//  Helpers
// ---------------------------------------------------------------------------
function esc(s) {
  if (s == null) return ''
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function fmtDate(iso) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

function write(path, contents) {
  const full = join(ROOT, path)
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, contents, 'utf8')
}

// ---------------------------------------------------------------------------
//  Layout
// ---------------------------------------------------------------------------
function header(active) {
  const links = NAV.map(
    (n) =>
      `<a href="${n.href}" class="nav-link${active === n.href ? ' is-active' : ''}">${esc(
        n.label,
      )}</a>`,
  ).join('')
  return `
<header class="site-header">
  <div class="container header-inner">
    <a href="/" class="logo" aria-label="${esc(SITE.name)} — главная">
      <span class="logo-mark" aria-hidden="true">
        <span class="logo-mark-inner">F</span>
      </span>
      <span class="logo-text">
        <span class="logo-name">${esc(SITE.name)}</span>
        <span class="logo-sub">${esc(SITE.tagline)}</span>
      </span>
    </a>
    <button class="menu-toggle" id="menuToggle" aria-label="Меню" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
    <nav class="primary-nav" id="primaryNav">${links}</nav>
  </div>
</header>`
}

function footer() {
  const year = new Date().getFullYear()
  return `
<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <div class="footer-brand">
        <span class="footer-mark">F</span>
        <span>${esc(SITE.name)}</span>
      </div>
      <p class="footer-tag">${esc(SITE.tagline)}.<br>Сайт не аффилирован с Axlebolt.</p>
    </div>
    <div>
      <h4>Разделы</h4>
      <ul>
        <li><a href="/promo/">Все промокоды</a></li>
        <li><a href="/guides/">Гайды и тактики</a></li>
        <li><a href="/about/">О проекте</a></li>
      </ul>
    </div>
    <div>
      <h4>Информация</h4>
      <ul>
        <li><a href="/faq/">Частые вопросы</a></li>
        <li><a href="/contact/">Связаться</a></li>
      </ul>
    </div>
    <div>
      <h4>Документы</h4>
      <ul>
        <li><a href="/privacy/">Политика конфиденциальности</a></li>
        <li><a href="/terms/">Пользовательское соглашение</a></li>
      </ul>
    </div>
  </div>
  <div class="container footer-legal">
    <span>© ${year} ${esc(SITE.name)} · ${esc(SITE.domain)}</span>
    <span>Standoff 2 — товарный знак Axlebolt Ltd. Используется в информационных целях.</span>
  </div>
</footer>`
}

function page({ title, description, active = '/', body, canonical = '/' }) {
  const fullTitle = title ? `${title} — ${SITE.name}` : `${SITE.name} — ${SITE.tagline}`
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="theme-color" content="#0a0b14" />
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || SITE.description)}" />
<link rel="canonical" href="https://${SITE.domain}${canonical}" />
<meta property="og:title" content="${esc(fullTitle)}" />
<meta property="og:description" content="${esc(description || SITE.description)}" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="ru_RU" />
<meta property="og:site_name" content="${esc(SITE.name)}" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/styles.css" />
</head>
<body>
${header(active)}
<main>${body}</main>
${footer()}
<script src="/assets/app.js" defer></script>
</body>
</html>`
}

// ---------------------------------------------------------------------------
//  Cards & components
// ---------------------------------------------------------------------------
function categoryLabel(cat) {
  return (PROMO_CATEGORIES[cat] && PROMO_CATEGORIES[cat].label) || cat
}
function rarityLabel(r) {
  return (PROMO_RARITIES[r] && PROMO_RARITIES[r].label) || r
}

function promoTitle(p) {
  return p.reward
}

function promoCard(p) {
  const cat = categoryLabel(p.category)
  const expires = p.expiresAt ? `до ${fmtDate(p.expiresAt)}` : 'бессрочно'
  const haystack = [p.code, p.reward, p.description, p.category, p.rarity]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return `
<article class="promo-card" data-category="${esc(p.category)}" data-search="${esc(haystack)}">
  <div class="promo-card-top">
    <span class="badge badge-${esc(p.category)}">${esc(cat)}</span>
    <span class="badge-rarity rarity-${esc(p.rarity)}">${esc(rarityLabel(p.rarity))}</span>
  </div>
  <h3 class="promo-title"><a href="/promo/${esc(p.id)}/">${esc(promoTitle(p))}</a></h3>
  <p class="promo-desc">${esc(p.description.slice(0, 110))}${p.description.length > 110 ? '…' : ''}</p>
  <div class="promo-code-row">
    <code class="promo-code" data-code="${esc(p.code)}">${'•'.repeat(
      Math.min(10, p.code.length),
    )}</code>
    <button class="btn btn-primary btn-copy" type="button" data-code="${esc(p.code)}">Показать</button>
  </div>
  <div class="promo-meta">
    <span class="promo-expires">${esc(expires)}</span>
    <a href="/promo/${esc(p.id)}/" class="link-arrow">Подробнее</a>
  </div>
</article>`
}

function guideCard(g) {
  const diff = (DIFFICULTIES[g.difficulty] && DIFFICULTIES[g.difficulty].label) || g.difficulty
  const topic = TOPICS[g.topic] || g.topic
  return `
<a class="guide-card" href="/guides/${esc(g.slug)}/">
  <div class="guide-meta">
    <span class="diff diff-${esc(g.difficulty)}">${esc(diff)}</span>
    <span class="dot">·</span>
    <span>${esc(topic)}</span>
    <span class="dot">·</span>
    <span>${esc(g.readMinutes)} мин</span>
  </div>
  <h3 class="guide-title">${esc(g.title)}</h3>
  <p class="guide-summary">${esc(g.summary)}</p>
  <span class="guide-cta">Читать гайд →</span>
</a>`
}

function renderBlocks(blocks) {
  if (!Array.isArray(blocks)) return ''
  return blocks
    .map((b) => {
      switch (b.type) {
        case 'h':
          return `<h2>${esc(b.text)}</h2>`
        case 'p':
          return `<p>${esc(b.text)}</p>`
        case 'list':
          return `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`
        case 'quote':
          return `<blockquote>${esc(b.text)}${
            b.author ? `<cite>— ${esc(b.author)}</cite>` : ''
          }</blockquote>`
        default:
          return ''
      }
    })
    .join('\n')
}

// ---------------------------------------------------------------------------
//  Pages
// ---------------------------------------------------------------------------
function pageIndex() {
  const top = [...promoCodes]
    .sort((a, b) => +new Date(b.addedAt) - +new Date(a.addedAt))
    .slice(0, 6)
  const popular = guides.slice(0, 4)
  const totalPromo = promoCodes.length
  const totalGuides = guides.length

  return page({
    title: '',
    description: SITE.description,
    active: '/',
    canonical: '/',
    body: `
<section class="hero">
  <div class="hero-glow" aria-hidden="true"></div>
  <div class="container hero-inner">
    <div class="hero-text">
      <span class="eyebrow"><span class="eyebrow-dot"></span>Standoff 2 · ${new Date().getFullYear()}</span>
      <h1 class="hero-title">
        Промокоды и тактики<br />
        для <span class="text-accent">Standoff 2</span>
      </h1>
      <p class="hero-lead">${esc(SITE.description)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary btn-lg" href="/promo/">Все промокоды</a>
        <a class="btn btn-ghost btn-lg" href="/guides/">Открыть гайды</a>
      </div>
    </div>
    <div class="hero-stats">
      <div class="stat">
        <strong>${totalPromo}</strong>
        <span>активных кодов</span>
      </div>
      <div class="stat">
        <strong>${totalGuides}</strong>
        <span>детальных гайдов</span>
      </div>
      <div class="stat">
        <strong>24/7</strong>
        <span>обновления каталога</span>
      </div>
    </div>
  </div>
</section>

<section class="container section">
  <div class="section-head">
    <div>
      <span class="eyebrow">Свежее</span>
      <h2>Последние промокоды</h2>
    </div>
    <a href="/promo/" class="link-arrow">Весь каталог →</a>
  </div>
  <div class="grid grid-promo">${top.map(promoCard).join('')}</div>
</section>

<section class="container section">
  <div class="section-head">
    <div>
      <span class="eyebrow">Прокачка</span>
      <h2>Популярные гайды</h2>
    </div>
    <a href="/guides/" class="link-arrow">Все гайды →</a>
  </div>
  <div class="grid grid-guides">${popular.map(guideCard).join('')}</div>
</section>

<section class="container section">
  <div class="features">
    <article class="feature">
      <div class="feature-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="9"/></svg>
      </div>
      <h3>Только проверенные</h3>
      <p>Каждый промокод активируется редакцией ${esc(SITE.name)} на реальном аккаунте до публикации.</p>
    </article>
    <article class="feature">
      <div class="feature-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h7v8l10-12h-7V2z"/></svg>
      </div>
      <h3>Без регистраций</h3>
      <p>Никаких форм, подписок и личных данных. Открыл код, скопировал, ввёл в Standoff 2 — готово.</p>
    </article>
    <article class="feature">
      <div class="feature-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3l3 3M3 21l3.5-1 11.5-11.5-2.5-2.5L4 17.5 3 21z"/></svg>
      </div>
      <h3>Глубокие гайды</h3>
      <p>Не «топ-10 советов», а полные разборы экономики, спрея AK-47 и тактик на каждой карте маппула.</p>
    </article>
  </div>
</section>

<section class="container section">
  <div class="cta-banner">
    <div class="cta-glow" aria-hidden="true"></div>
    <div class="cta-content">
      <span class="eyebrow">База знаний</span>
      <h2>Каталог растёт каждую неделю</h2>
      <p>Команда ${esc(SITE.name)} мониторит обновления Axlebolt, ловит промокоды со стримов и пишет тактики, проверенные в Чемпион-ранкеде.</p>
      <a class="btn btn-primary btn-lg" href="/promo/">Перейти в каталог</a>
    </div>
  </div>
</section>
`,
  })
}

function pagePromoList() {
  const cats = ['all', ...new Set(promoCodes.map((p) => p.category))]
  const buttons = cats
    .map(
      (c) =>
        `<button class="filter-btn${c === 'all' ? ' is-active' : ''}" data-filter="${esc(c)}">${esc(
          c === 'all' ? 'Все' : categoryLabel(c),
        )}</button>`,
    )
    .join('')
  return page({
    title: 'Каталог промокодов Standoff 2',
    description:
      'Все актуальные промокоды Standoff 2: на голду, кейсы, скины оружия, элементы боевого пропуска и сезонные ивенты. Проверено редакцией FRAG.',
    active: '/promo/',
    canonical: '/promo/',
    body: `
<section class="page-head">
  <div class="container">
    <span class="eyebrow">Каталог</span>
    <h1>Промокоды Standoff 2</h1>
    <p class="lead">${promoCodes.length} активных промокодов. Каждый код проверяется редакцией ${esc(SITE.name)} перед публикацией.</p>
  </div>
</section>
<section class="container section">
  <div class="catalog-controls">
    <div class="filter-row">${buttons}</div>
    <div class="search-wrap">
      <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
      <input type="search" id="catalogSearch" class="catalog-search" placeholder="Поиск по награде, оружию, карте…" />
    </div>
  </div>
  <div class="grid grid-promo" id="catalogGrid">${promoCodes.map(promoCard).join('')}</div>
  <p class="empty-state hidden" id="catalogEmpty">По вашему запросу ничего не найдено. Попробуйте сменить фильтр.</p>
</section>
`,
  })
}

function pagePromoDetail(p) {
  const others = promoCodes.filter((x) => x.id !== p.id).slice(0, 3)
  const title = promoTitle(p)
  return page({
    title,
    description: `${title} — промокод ${p.code} для Standoff 2. ${p.description.slice(0, 120)}`,
    active: '/promo/',
    canonical: `/promo/${p.id}/`,
    body: `
<section class="container section">
  <nav class="breadcrumb"><a href="/promo/">← Все промокоды</a></nav>
  <article class="promo-detail">
    <header>
      <div class="promo-detail-tags">
        <span class="badge badge-${esc(p.category)}">${esc(categoryLabel(p.category))}</span>
        <span class="badge-rarity rarity-${esc(p.rarity)}">${esc(rarityLabel(p.rarity))}</span>
      </div>
      <h1>${esc(title)}</h1>
      <p class="lead">${esc(p.description)}</p>
    </header>

    <div class="promo-claim">
      <div class="promo-code-block">
        <span class="promo-code-label">Промокод</span>
        <code class="promo-code-big" data-code="${esc(p.code)}">${'•'.repeat(
      Math.min(14, p.code.length),
    )}</code>
      </div>
      <button class="btn btn-primary btn-copy btn-lg" type="button" data-code="${esc(p.code)}">Показать код</button>
    </div>

    <h2>Что вы получите</h2>
    <p>${esc(p.reward)}</p>

    <h2>Как активировать в Standoff 2</h2>
    <ol class="steps">
      ${p.howToUse.map((s) => `<li>${esc(s)}</li>`).join('\n      ')}
    </ol>

    ${p.expiresAt ? `<div class="info-box">Действует до <strong>${esc(fmtDate(p.expiresAt))}</strong>. После этой даты код может быть деактивирован Axlebolt.</div>` : ''}

    <p class="muted">Добавлен в каталог: ${esc(fmtDate(p.addedAt))}.</p>
  </article>

  ${others.length > 0 ? `<aside class="related">
    <h2>Другие промокоды</h2>
    <div class="grid grid-promo">${others.map(promoCard).join('')}</div>
  </aside>` : ''}
</section>
`,
  })
}

function pageGuidesList() {
  return page({
    title: 'Гайды по Standoff 2',
    description:
      'Гайды по Standoff 2 от FRAG: тренировка прицела, контроль отдачи AK-47, экономика раундов, тактики на Sandstone и Province, карта спреев.',
    active: '/guides/',
    canonical: '/guides/',
    body: `
<section class="page-head">
  <div class="container">
    <span class="eyebrow">Обучение</span>
    <h1>Гайды по Standoff 2</h1>
    <p class="lead">Разборы тактик, экономики, настроек и психологии игры. Пишет редакция ${esc(SITE.name)}.</p>
  </div>
</section>
<section class="container section">
  <div class="grid grid-guides">${guides.map(guideCard).join('')}</div>
</section>
`,
  })
}

function pageGuideDetail(g) {
  const related = guides.filter((x) => x.slug !== g.slug).slice(0, 3)
  const diff = (DIFFICULTIES[g.difficulty] && DIFFICULTIES[g.difficulty].label) || g.difficulty
  const topic = TOPICS[g.topic] || g.topic
  return page({
    title: g.title,
    description: g.summary,
    active: '/guides/',
    canonical: `/guides/${g.slug}/`,
    body: `
<section class="container section">
  <nav class="breadcrumb"><a href="/guides/">← Все гайды</a></nav>
  <article class="article">
    <header>
      <div class="article-tags">
        <span class="diff diff-${esc(g.difficulty)}">${esc(diff)}</span>
        <span class="dot">·</span>
        <span>${esc(topic)}</span>
        <span class="dot">·</span>
        <span>${esc(g.readMinutes)} мин чтения</span>
      </div>
      <h1>${esc(g.title)}</h1>
      <p class="lead">${esc(g.summary)}</p>
    </header>
    <div class="article-body">${renderBlocks(g.body)}</div>
  </article>

  ${related.length > 0 ? `<aside class="related">
    <h2>Похожие гайды</h2>
    <div class="grid grid-guides">${related.map(guideCard).join('')}</div>
  </aside>` : ''}
</section>
`,
  })
}

function pageAbout() {
  return page({
    title: 'О проекте',
    description: `${SITE.name} — независимый портал по Standoff 2.`,
    active: '/about/',
    canonical: '/about/',
    body: `
<section class="page-head">
  <div class="container">
    <span class="eyebrow">О нас</span>
    <h1>О проекте ${esc(SITE.name)}</h1>
  </div>
</section>
<section class="container section static-content">
  <p class="lead">${esc(SITE.name)} — независимый информационный портал, посвящённый игре Standoff 2 от студии Axlebolt. Мы не связаны с разработчиком и не получаем от него вознаграждения за публикации.</p>
  <h2>Что мы делаем</h2>
  <ul>
    <li>Публикуем актуальные промокоды на голду, кейсы и скины Standoff 2.</li>
    <li>Пишем гайды по тактикам, экономике, настройкам прицела и оружию.</li>
    <li>Разбираем карты маппула — Sandstone, Province, Sakura, Rust.</li>
  </ul>
  <h2>Принципы редакции</h2>
  <ul>
    <li>Каждый промокод проверяется на реальном аккаунте до публикации.</li>
    <li>В материалах указываем источник информации (патчноут, объявление студии).</li>
    <li>Не публикуем читы, программы для накрутки и любые нарушения правил Axlebolt.</li>
  </ul>
  <h2>Связь с редакцией</h2>
  <p>Нашли неработающий промокод, ошибку в гайде или хотите предложить тему — пишите на <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a> или через <a href="/contact/">страницу контактов</a>.</p>
</section>
`,
  })
}

function pageFaq() {
  const items = [
    {
      q: 'Промокоды действительно работают?',
      a: 'Да. Каждый код перед публикацией проверяется редакцией FRAG на реальном аккаунте Standoff 2. Если код перестал работать — напишите нам, и мы пометим его как истёкший в течение нескольких часов.',
    },
    {
      q: 'Где вводить промокод в Standoff 2?',
      a: 'В главном меню откройте «Магазин», затем нажмите на иконку подарка в правом верхнем углу. В появившемся поле введите код и подтвердите. Награда зачислится сразу.',
    },
    {
      q: 'Промокод вводится, но награда не приходит. Что делать?',
      a: 'Проверьте инвентарь в разделе «Профиль» — голда и скины обычно добавляются туда сразу. Если их нет, перезайдите в игру. Если и после этого нет — код мог быть привязан к одноразовому использованию или истечь в момент активации.',
    },
    {
      q: 'Почему один код у одного игрока работает, а у другого — нет?',
      a: 'Часть промокодов Axlebolt раздаёт ограниченным тиражом или с привязкой к Discord ID, региону аккаунта, длительности существования аккаунта. В описании каждого кода мы указываем такие ограничения.',
    },
    {
      q: 'Могу ли я попасть в бан за использование промокодов?',
      a: 'Нет, если промокод опубликован самим Axlebolt — это легальный канал получения внутриигровой валюты. Запрещены только сторонние сайты с продажей голды и взломанные аккаунты — этим мы не занимаемся.',
    },
    {
      q: 'Сайт берёт деньги за промокоды?',
      a: 'Нет, никогда. Все материалы FRAG бесплатны, без регистрации, подписок и платных уровней.',
    },
  ]
  const faqHtml = items
    .map(
      (it, i) => `
    <details class="faq-item"${i === 0 ? ' open' : ''}>
      <summary>${esc(it.q)}</summary>
      <div class="faq-answer">${esc(it.a)}</div>
    </details>`,
    )
    .join('')
  return page({
    title: 'Частые вопросы',
    description: 'Частые вопросы о промокодах Standoff 2 и работе портала FRAG.',
    active: '/faq/',
    canonical: '/faq/',
    body: `
<section class="page-head">
  <div class="container">
    <span class="eyebrow">Помощь</span>
    <h1>Частые вопросы</h1>
    <p class="lead">Ответы редакции на самые частые вопросы про промокоды и Standoff 2.</p>
  </div>
</section>
<section class="container section">
  <div class="faq-list">${faqHtml}</div>
</section>
`,
  })
}

function pageContact() {
  return page({
    title: 'Связаться',
    description: `Связаться с редакцией ${SITE.name} — обратная связь по промокодам Standoff 2.`,
    active: '/about/',
    canonical: '/contact/',
    body: `
<section class="page-head">
  <div class="container">
    <span class="eyebrow">Связь</span>
    <h1>Связаться с редакцией</h1>
    <p class="lead">Есть нерабочий промокод, нашли ошибку в гайде или хотите предложить материал — выберите подходящий канал.</p>
  </div>
</section>
<section class="container section">
  <div class="contact-grid">
    <article class="contact-card">
      <h3>Редакция</h3>
      <p>Для общих вопросов и предложений по контенту.</p>
      <a href="mailto:${esc(SITE.email)}" class="btn btn-primary">${esc(SITE.email)}</a>
    </article>
    <article class="contact-card">
      <h3>Реклама</h3>
      <p>Размещение рекламы, партнёрские интеграции, обзоры серверов.</p>
      <a href="mailto:ads@${esc(SITE.domain)}" class="btn btn-ghost">ads@${esc(SITE.domain)}</a>
    </article>
    <article class="contact-card">
      <h3>Юридические запросы</h3>
      <p>DMCA, нарушения авторских прав, претензии Axlebolt.</p>
      <a href="mailto:legal@${esc(SITE.domain)}" class="btn btn-ghost">legal@${esc(SITE.domain)}</a>
    </article>
  </div>
  <div class="info-box" style="margin-top:2rem">
    <strong>Время ответа:</strong> до 48 часов в рабочие дни. На запросы по нерабочим промокодам отвечаем в течение нескольких часов.
  </div>
</section>
`,
  })
}

function pagePrivacy() {
  return page({
    title: 'Политика конфиденциальности',
    description: `Политика конфиденциальности ${SITE.name}.`,
    active: '/about/',
    canonical: '/privacy/',
    body: `
<section class="page-head">
  <div class="container">
    <span class="eyebrow">Документ</span>
    <h1>Политика конфиденциальности</h1>
    <p class="lead">Действует с 1 января ${new Date().getFullYear()} года.</p>
  </div>
</section>
<section class="container section static-content">
  <h2>1. Какие данные мы собираем</h2>
  <p>${esc(SITE.name)} (${esc(SITE.domain)}) является информационным порталом. Мы не требуем регистрации и не собираем персональные данные пользователей.</p>
  <p>Автоматически собираются обезличенные технические данные через систему аналитики: IP-адрес (только для гео-определения региона), тип браузера и устройства, источник перехода, посещённые страницы, время визита.</p>
  <h2>2. Зачем мы используем данные</h2>
  <ul>
    <li>Для понимания, какие материалы интересны читателям, чтобы улучшать редакцию.</li>
    <li>Для технической диагностики (выявление проблем с загрузкой страниц).</li>
    <li>Для статистических отчётов перед рекламодателями (агрегированные данные, без идентификации).</li>
  </ul>
  <h2>3. Cookie</h2>
  <p>Сайт использует cookie только для нужд аналитики и для запоминания вашего выбора фильтров в каталоге промокодов. Cookie не содержат личной информации.</p>
  <h2>4. Третьи стороны</h2>
  <p>Мы используем сервисы Яндекс.Метрика для веб-аналитики. Этот сервис обрабатывает обезличенные данные согласно собственной политике.</p>
  <h2>5. Ваши права</h2>
  <p>Вы имеете право запросить удаление ваших данных, написав на <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>. Удаление будет произведено в течение 30 дней.</p>
  <h2>6. Контакты</h2>
  <p>По всем вопросам о персональных данных пишите на <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>.</p>
</section>
`,
  })
}

function pageTerms() {
  return page({
    title: 'Пользовательское соглашение',
    description: `Пользовательское соглашение ${SITE.name}.`,
    active: '/about/',
    canonical: '/terms/',
    body: `
<section class="page-head">
  <div class="container">
    <span class="eyebrow">Документ</span>
    <h1>Пользовательское соглашение</h1>
    <p class="lead">Действует с 1 января ${new Date().getFullYear()} года.</p>
  </div>
</section>
<section class="container section static-content">
  <h2>1. Общие положения</h2>
  <p>Сайт ${esc(SITE.domain)} (далее — «${esc(SITE.name)}») является независимым информационным порталом о игре Standoff 2. ${esc(SITE.name)} не аффилирован с Axlebolt Ltd. — разработчиком игры — и не является официальным представителем студии.</p>
  <h2>2. Контент</h2>
  <p>Все материалы публикуются с информационной целью. Промокоды собираются из открытых источников: официальных стримов Axlebolt, Discord-сервера, объявлений студии в социальных сетях. Мы не гарантируем работоспособность каждого кода в момент его использования.</p>
  <h2>3. Запрещённое использование</h2>
  <ul>
    <li>Использовать материалы сайта для нарушения правил Axlebolt в Standoff 2.</li>
    <li>Копировать тексты гайдов на другие ресурсы без указания источника.</li>
    <li>Использовать автоматические парсеры и боты для массового скачивания.</li>
  </ul>
  <h2>4. Ответственность</h2>
  <p>Администрация ${esc(SITE.name)} не несёт ответственности за действия Axlebolt в отношении аккаунтов пользователей, использовавших промокоды с нашего сайта. Вся ответственность за активацию промокодов лежит на пользователе.</p>
  <h2>5. Авторские права</h2>
  <p>Standoff 2 — товарный знак Axlebolt Ltd. Все игровые скриншоты, названия оружия, карт и предметов используются в информационных целях согласно принципу добросовестного использования (fair use).</p>
  <h2>6. Изменения соглашения</h2>
  <p>${esc(SITE.name)} вправе изменять условия соглашения. Актуальная версия всегда доступна по адресу ${esc(SITE.domain)}/terms/.</p>
  <h2>7. Контакты</h2>
  <p>По вопросам соглашения и претензиям пишите на <a href="mailto:legal@${esc(SITE.domain)}">legal@${esc(SITE.domain)}</a>.</p>
</section>
`,
  })
}

// ---------------------------------------------------------------------------
//  CSS — dark gaming neon theme
// ---------------------------------------------------------------------------
function buildCss() {
  return `/* FRAG · ${SITE.domain} · static export */
:root {
  --bg: #0a0b14;
  --bg-elev: #14162a;
  --surface: #1a1d35;
  --surface-2: #232645;
  --border: #2a2e52;
  --border-strong: #3a3f6e;
  --accent: #ff6b00;
  --accent-glow: rgba(255, 107, 0, 0.35);
  --accent-2: #00d9ff;
  --accent-2-glow: rgba(0, 217, 255, 0.25);
  --text: #e8eaf2;
  --text-strong: #ffffff;
  --muted: #7a7e9a;
  --success: #10b981;
  --danger: #ef4444;
  --warn: #f59e0b;
  --radius: 12px;
  --radius-lg: 18px;
  --shadow-glow: 0 0 32px var(--accent-glow);
}

* { box-sizing: border-box; }
*::before, *::after { box-sizing: border-box; }

html, body { margin: 0; padding: 0; }
html { background: var(--bg); }
body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: var(--text);
  background: var(--bg);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  font-feature-settings: 'cv02', 'cv03', 'cv04';
  min-height: 100vh;
  overflow-x: hidden;
}

img, svg { max-width: 100%; display: block; }
a { color: var(--accent-2); text-decoration: none; transition: color 0.15s; }
a:hover { color: var(--accent); }

.container { max-width: 1200px; margin: 0 auto; padding: 0 1.25rem; }
.section { padding: 4rem 1.25rem; }
.hidden { display: none !important; }

/* ---------- Header ---------- */
.site-header {
  position: sticky; top: 0; z-index: 50;
  background: rgba(10, 11, 20, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.header-inner {
  display: flex; align-items: center; justify-content: space-between;
  height: 72px;
}
.logo {
  display: inline-flex; align-items: center; gap: 0.75rem;
  color: var(--text-strong);
}
.logo:hover { color: var(--text-strong); }
.logo-mark {
  display: inline-flex; align-items: center; justify-content: center;
  width: 40px; height: 40px;
  background: linear-gradient(135deg, var(--accent) 0%, #ff8d3a 100%);
  border-radius: 10px;
  box-shadow: 0 0 0 1px rgba(255, 107, 0, 0.3), 0 8px 24px var(--accent-glow);
  font-family: 'Inter', sans-serif;
  font-weight: 900;
  font-size: 1.25rem;
  color: #0a0b14;
  letter-spacing: -0.04em;
}
.logo-mark-inner { transform: skewX(-8deg); }
.logo-text { display: flex; flex-direction: column; line-height: 1.1; }
.logo-name {
  font-weight: 900;
  font-size: 1.25rem;
  letter-spacing: -0.02em;
  color: var(--text-strong);
}
.logo-sub {
  font-size: 0.7rem;
  color: var(--muted);
  font-weight: 500;
  margin-top: 2px;
}

.primary-nav {
  display: flex; gap: 0.25rem; align-items: center;
}
.nav-link {
  color: var(--text); font-weight: 500;
  padding: 0.5rem 0.875rem; border-radius: 8px;
  font-size: 0.95rem;
  transition: all 0.15s;
}
.nav-link:hover { background: var(--surface); color: var(--text-strong); }
.nav-link.is-active {
  background: var(--surface);
  color: var(--accent);
  box-shadow: inset 0 -2px 0 var(--accent);
}

.menu-toggle {
  display: none;
  flex-direction: column; gap: 5px;
  background: none; border: none; cursor: pointer; padding: 8px;
}
.menu-toggle span {
  display: block; width: 22px; height: 2px;
  background: var(--text);
  transition: transform 0.2s;
  border-radius: 2px;
}

@media (max-width: 860px) {
  .menu-toggle { display: flex; }
  .primary-nav {
    display: none;
    position: absolute; top: 72px; left: 0; right: 0;
    flex-direction: column; align-items: stretch;
    background: var(--bg-elev);
    border-bottom: 1px solid var(--border);
    padding: 0.75rem 1rem;
    gap: 0;
  }
  .primary-nav.is-open { display: flex; }
  .nav-link { padding: 0.875rem 1rem; border-radius: 10px; }
}

/* ---------- Buttons ---------- */
.btn {
  display: inline-flex; align-items: center; justify-content: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  font-family: inherit; font-weight: 700; font-size: 0.95rem;
  letter-spacing: 0.01em;
  border-radius: 10px;
  border: 1px solid transparent;
  cursor: pointer;
  text-decoration: none;
  transition: all 0.15s;
  white-space: nowrap;
}
.btn-primary {
  background: linear-gradient(135deg, var(--accent) 0%, #ff8d3a 100%);
  color: #0a0b14;
  box-shadow: 0 4px 16px var(--accent-glow);
}
.btn-primary:hover {
  color: #0a0b14;
  transform: translateY(-1px);
  box-shadow: 0 8px 24px var(--accent-glow);
}
.btn-ghost {
  background: var(--surface);
  color: var(--text-strong);
  border-color: var(--border-strong);
}
.btn-ghost:hover {
  background: var(--surface-2);
  border-color: var(--accent);
  color: var(--text-strong);
}
.btn-lg { padding: 0.95rem 1.75rem; font-size: 1rem; border-radius: 12px; }

.btn-copy.is-copied {
  background: var(--success);
  color: #0a0b14;
  box-shadow: 0 4px 16px rgba(16, 185, 129, 0.3);
}

/* ---------- Hero ---------- */
.hero {
  position: relative;
  padding: 5rem 1.25rem 4rem;
  overflow: hidden;
  background: linear-gradient(180deg, var(--bg) 0%, #0d0f1f 100%);
  border-bottom: 1px solid var(--border);
}
.hero-glow {
  position: absolute; top: -200px; right: -100px;
  width: 600px; height: 600px;
  background: radial-gradient(circle, var(--accent-glow) 0%, transparent 60%);
  filter: blur(40px);
  pointer-events: none;
  z-index: 0;
}
.hero::before {
  content: ''; position: absolute;
  inset: 0;
  background-image:
    linear-gradient(var(--border) 1px, transparent 1px),
    linear-gradient(90deg, var(--border) 1px, transparent 1px);
  background-size: 40px 40px;
  background-position: -1px -1px;
  opacity: 0.15;
  mask-image: radial-gradient(ellipse at center, black 0%, transparent 70%);
  -webkit-mask-image: radial-gradient(ellipse at center, black 0%, transparent 70%);
  pointer-events: none;
}
.hero-inner {
  position: relative; z-index: 1;
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 4rem;
  align-items: center;
}
.hero-text { display: flex; flex-direction: column; gap: 1.5rem; }
.eyebrow {
  display: inline-flex; align-items: center; gap: 0.5rem;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--accent-2);
}
.eyebrow-dot {
  width: 6px; height: 6px;
  background: var(--accent-2);
  border-radius: 50%;
  box-shadow: 0 0 8px var(--accent-2-glow);
}
.hero-title {
  font-family: 'Inter', sans-serif;
  font-weight: 900;
  font-size: clamp(2.25rem, 5vw, 4rem);
  line-height: 1.05;
  letter-spacing: -0.03em;
  color: var(--text-strong);
  margin: 0;
  text-balance: balance;
}
.text-accent {
  color: var(--accent);
  text-shadow: 0 0 32px var(--accent-glow);
}
.hero-lead {
  color: var(--muted);
  font-size: 1.0625rem;
  max-width: 540px;
  text-pretty: pretty;
  margin: 0;
}
.hero-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }

.hero-stats {
  display: flex; flex-direction: column; gap: 1rem;
  padding: 2rem;
  background: linear-gradient(180deg, var(--surface) 0%, var(--bg-elev) 100%);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}
.hero-stats .stat {
  display: flex; flex-direction: column;
  padding: 1rem 0;
  border-bottom: 1px solid var(--border);
}
.hero-stats .stat:last-child { border-bottom: none; }
.hero-stats .stat strong {
  font-family: 'JetBrains Mono', monospace;
  font-size: 2.25rem;
  font-weight: 700;
  color: var(--accent);
  line-height: 1;
  letter-spacing: -0.02em;
}
.hero-stats .stat span {
  margin-top: 0.5rem;
  font-size: 0.85rem;
  color: var(--muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 600;
}

@media (max-width: 860px) {
  .hero-inner { grid-template-columns: 1fr; gap: 2rem; }
}

/* ---------- Section heads ---------- */
.section-head {
  display: flex; align-items: flex-end; justify-content: space-between;
  gap: 1rem;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}
.section-head h2 {
  font-family: 'Inter', sans-serif;
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text-strong);
  margin: 0.25rem 0 0;
}
.link-arrow {
  font-weight: 600;
  font-size: 0.95rem;
  color: var(--accent-2);
  transition: gap 0.2s;
}
.link-arrow:hover { color: var(--accent); }

/* ---------- Page head ---------- */
.page-head {
  padding: 4rem 0 2.5rem;
  border-bottom: 1px solid var(--border);
  background: linear-gradient(180deg, #0d0f1f 0%, var(--bg) 100%);
}
.page-head h1 {
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 900;
  letter-spacing: -0.03em;
  color: var(--text-strong);
  margin: 0.5rem 0 1rem;
  line-height: 1.1;
}
.page-head .lead {
  color: var(--muted);
  font-size: 1.0625rem;
  max-width: 700px;
  margin: 0;
}

/* ---------- Grids ---------- */
.grid { display: grid; gap: 1.25rem; }
.grid-promo { grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }
.grid-guides { grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); }

/* ---------- Promo card ---------- */
.promo-card {
  position: relative;
  display: flex; flex-direction: column;
  background: linear-gradient(180deg, var(--surface) 0%, var(--bg-elev) 100%);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.25rem;
  transition: all 0.2s;
  overflow: hidden;
}
.promo-card::before {
  content: ''; position: absolute;
  top: 0; left: 0; right: 0; height: 3px;
  background: linear-gradient(90deg, transparent 0%, var(--accent) 50%, transparent 100%);
  opacity: 0;
  transition: opacity 0.2s;
}
.promo-card:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
  box-shadow: 0 16px 40px rgba(0,0,0,0.4), 0 0 0 1px var(--border-strong);
}
.promo-card:hover::before { opacity: 1; }

.promo-card-top {
  display: flex; gap: 0.5rem; flex-wrap: wrap;
  margin-bottom: 0.875rem;
}
.badge {
  display: inline-flex; align-items: center;
  padding: 0.25rem 0.625rem;
  font-size: 0.7rem; font-weight: 700;
  letter-spacing: 0.06em; text-transform: uppercase;
  border-radius: 999px;
}
.badge-gold     { background: rgba(234, 88, 12, 0.15); color: #fb923c; }
.badge-skin     { background: rgba(14, 165, 233, 0.15); color: #38bdf8; }
.badge-case     { background: rgba(124, 58, 237, 0.15); color: #a78bfa; }
.badge-free     { background: rgba(16, 185, 129, 0.15); color: #34d399; }
.badge-event    { background: rgba(220, 38, 38, 0.15); color: #f87171; }

.badge-rarity {
  display: inline-flex; align-items: center;
  padding: 0.25rem 0.625rem;
  font-size: 0.7rem; font-weight: 700;
  letter-spacing: 0.06em; text-transform: uppercase;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--muted);
}
.rarity-common    { color: #9ca3af; }
.rarity-rare      { color: #38bdf8; box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.3); }
.rarity-epic      { color: #a78bfa; box-shadow: inset 0 0 0 1px rgba(167, 139, 250, 0.3); }
.rarity-legendary { color: var(--accent); box-shadow: inset 0 0 0 1px rgba(255, 107, 0, 0.4); }

.promo-title { margin: 0 0 0.5rem; }
.promo-title a {
  font-family: 'Inter', sans-serif;
  font-weight: 700;
  font-size: 1.0625rem;
  color: var(--text-strong);
  letter-spacing: -0.01em;
  line-height: 1.3;
}
.promo-title a:hover { color: var(--accent); }
.promo-desc {
  margin: 0 0 1.25rem;
  font-size: 0.875rem;
  color: var(--muted);
  line-height: 1.5;
  flex-grow: 1;
}

.promo-code-row {
  display: flex; gap: 0.5rem;
  margin-bottom: 0.75rem;
}
.promo-code {
  flex-grow: 1;
  padding: 0.625rem 0.875rem;
  font-family: 'JetBrains Mono', monospace;
  font-weight: 700;
  font-size: 0.95rem;
  letter-spacing: 0.05em;
  background: var(--bg);
  color: var(--text-strong);
  border: 1px solid var(--border);
  border-radius: 8px;
  display: flex; align-items: center;
  user-select: all;
}
.promo-code.is-revealed {
  border-color: var(--accent);
  color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent-glow);
}
.btn-copy { padding: 0.625rem 1rem; font-size: 0.875rem; }

.promo-meta {
  display: flex; align-items: center; justify-content: space-between;
  padding-top: 0.75rem;
  border-top: 1px solid var(--border);
  font-size: 0.825rem;
  color: var(--muted);
}
.promo-expires { font-weight: 500; }

/* ---------- Guide card ---------- */
.guide-card {
  display: flex; flex-direction: column;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  color: var(--text);
  transition: all 0.2s;
}
.guide-card:hover {
  background: var(--surface-2);
  border-color: var(--accent-2);
  transform: translateY(-2px);
  box-shadow: 0 16px 40px rgba(0,0,0,0.4);
  color: var(--text);
}
.guide-meta {
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 0.8rem;
  color: var(--muted);
  margin-bottom: 0.75rem;
  flex-wrap: wrap;
}
.diff {
  padding: 0.2rem 0.55rem;
  font-size: 0.7rem; font-weight: 700;
  letter-spacing: 0.06em; text-transform: uppercase;
  border-radius: 999px;
}
.diff-beginner     { background: rgba(16, 185, 129, 0.15); color: #34d399; }
.diff-intermediate { background: rgba(245, 158, 11, 0.15); color: #fbbf24; }
.diff-advanced     { background: rgba(239, 68, 68, 0.15); color: #f87171; }
.dot { color: var(--border-strong); }

.guide-title {
  margin: 0 0 0.5rem;
  font-family: 'Inter', sans-serif;
  font-weight: 800;
  font-size: 1.125rem;
  line-height: 1.3;
  color: var(--text-strong);
  letter-spacing: -0.01em;
}
.guide-card:hover .guide-title { color: var(--accent-2); }
.guide-summary {
  margin: 0 0 1rem;
  color: var(--muted);
  font-size: 0.875rem;
  line-height: 1.5;
  flex-grow: 1;
}
.guide-cta {
  font-weight: 700;
  font-size: 0.875rem;
  color: var(--accent-2);
  margin-top: auto;
}
.guide-card:hover .guide-cta { color: var(--accent); }

/* ---------- Features ---------- */
.features {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.5rem;
}
.feature {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 2rem;
  transition: border-color 0.2s;
}
.feature:hover { border-color: var(--accent-2); }
.feature-icon {
  width: 48px; height: 48px;
  display: inline-flex; align-items: center; justify-content: center;
  background: rgba(0, 217, 255, 0.1);
  color: var(--accent-2);
  border: 1px solid rgba(0, 217, 255, 0.25);
  border-radius: 12px;
  margin-bottom: 1rem;
}
.feature-icon svg { width: 24px; height: 24px; }
.feature h3 {
  margin: 0 0 0.5rem;
  font-size: 1.125rem;
  font-weight: 800;
  color: var(--text-strong);
  letter-spacing: -0.01em;
}
.feature p { margin: 0; color: var(--muted); font-size: 0.9375rem; }

/* ---------- CTA banner ---------- */
.cta-banner {
  position: relative;
  padding: 4rem 2rem;
  background: linear-gradient(135deg, var(--surface) 0%, #1c1f3d 100%);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-lg);
  overflow: hidden;
  text-align: center;
}
.cta-glow {
  position: absolute;
  top: -100px; left: 50%; transform: translateX(-50%);
  width: 500px; height: 500px;
  background: radial-gradient(circle, var(--accent-glow) 0%, transparent 60%);
  filter: blur(60px);
  pointer-events: none;
}
.cta-content { position: relative; z-index: 1; max-width: 640px; margin: 0 auto; }
.cta-content h2 {
  font-size: clamp(1.5rem, 3vw, 2.25rem);
  font-weight: 900;
  letter-spacing: -0.02em;
  color: var(--text-strong);
  margin: 0.5rem 0 1rem;
}
.cta-content p { color: var(--muted); margin: 0 0 1.5rem; font-size: 1rem; }

/* ---------- Catalog filters ---------- */
.catalog-controls {
  display: flex; flex-direction: column; gap: 1rem;
  margin-bottom: 2rem;
}
@media (min-width: 700px) {
  .catalog-controls { flex-direction: row; align-items: center; justify-content: space-between; }
}
.filter-row {
  display: flex; gap: 0.5rem; flex-wrap: wrap;
}
.filter-btn {
  padding: 0.5rem 0.875rem;
  font-family: inherit;
  font-weight: 600;
  font-size: 0.875rem;
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.15s;
}
.filter-btn:hover { border-color: var(--border-strong); color: var(--text-strong); }
.filter-btn.is-active {
  background: var(--accent);
  border-color: var(--accent);
  color: #0a0b14;
  box-shadow: 0 4px 16px var(--accent-glow);
}

.search-wrap {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 280px;
}
.search-icon {
  position: absolute;
  left: 0.875rem;
  width: 18px; height: 18px;
  color: var(--muted);
  pointer-events: none;
}
.catalog-search {
  width: 100%;
  padding: 0.625rem 1rem 0.625rem 2.625rem;
  font-family: inherit; font-size: 0.9375rem;
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 10px;
  outline: none;
  transition: border-color 0.15s;
}
.catalog-search:focus { border-color: var(--accent-2); box-shadow: 0 0 0 3px rgba(0, 217, 255, 0.1); }
.catalog-search::placeholder { color: var(--muted); }

.empty-state {
  text-align: center;
  padding: 3rem;
  color: var(--muted);
  background: var(--surface);
  border: 1px dashed var(--border);
  border-radius: var(--radius-lg);
}

/* ---------- Promo detail ---------- */
.promo-detail {
  max-width: 760px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: clamp(1.5rem, 4vw, 2.5rem);
}
.promo-detail-tags { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
.promo-detail h1 {
  font-family: 'Inter', sans-serif;
  font-size: clamp(1.5rem, 3.5vw, 2.25rem);
  font-weight: 900;
  letter-spacing: -0.02em;
  color: var(--text-strong);
  margin: 0 0 1rem;
  line-height: 1.15;
}
.promo-detail .lead {
  color: var(--muted);
  font-size: 1.0625rem;
  margin: 0 0 2rem;
}
.promo-detail h2 {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--text-strong);
  letter-spacing: -0.01em;
  margin: 2rem 0 0.75rem;
}
.promo-claim {
  display: flex; flex-direction: column; gap: 0.75rem;
  padding: 1.5rem;
  background: var(--bg-elev);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius);
  margin: 1rem 0 2rem;
}
@media (min-width: 600px) {
  .promo-claim { flex-direction: row; align-items: center; }
}
.promo-code-block { flex-grow: 1; }
.promo-code-label {
  display: block;
  font-size: 0.7rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.1em;
  color: var(--muted);
  margin-bottom: 0.375rem;
}
.promo-code-big {
  font-family: 'JetBrains Mono', monospace;
  font-weight: 700; font-size: 1.5rem;
  letter-spacing: 0.05em;
  color: var(--text-strong);
  display: inline-block;
}
.promo-code-big.is-revealed { color: var(--accent); }

.steps {
  list-style: none; padding: 0;
  counter-reset: step;
  margin: 1rem 0;
}
.steps li {
  counter-increment: step;
  position: relative;
  padding: 0.875rem 1rem 0.875rem 3rem;
  background: var(--bg-elev);
  border: 1px solid var(--border);
  border-radius: 10px;
  margin-bottom: 0.5rem;
  font-size: 0.9375rem;
  line-height: 1.5;
}
.steps li::before {
  content: counter(step);
  position: absolute; left: 1rem; top: 50%; transform: translateY(-50%);
  width: 24px; height: 24px;
  background: var(--accent);
  color: #0a0b14;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-family: 'JetBrains Mono', monospace;
  font-weight: 700; font-size: 0.8rem;
}

.info-box {
  padding: 0.875rem 1rem;
  background: rgba(0, 217, 255, 0.08);
  border-left: 3px solid var(--accent-2);
  border-radius: 8px;
  font-size: 0.9375rem;
  margin: 1.5rem 0;
}
.muted { color: var(--muted); font-size: 0.875rem; }

.breadcrumb { margin-bottom: 1.5rem; font-size: 0.875rem; }
.breadcrumb a { color: var(--muted); }
.breadcrumb a:hover { color: var(--accent-2); }

/* ---------- Article ---------- */
.article {
  max-width: 760px;
  margin: 0 auto;
}
.article header { margin-bottom: 2rem; }
.article-tags {
  display: flex; align-items: center; gap: 0.5rem;
  font-size: 0.85rem; color: var(--muted);
  margin-bottom: 1rem;
  flex-wrap: wrap;
}
.article h1 {
  font-family: 'Inter', sans-serif;
  font-size: clamp(1.75rem, 4vw, 2.5rem);
  font-weight: 900;
  letter-spacing: -0.02em;
  color: var(--text-strong);
  margin: 0 0 1rem;
  line-height: 1.15;
}
.article .lead {
  font-size: 1.125rem;
  color: var(--muted);
  margin: 0;
}
.article-body { font-size: 1.0625rem; line-height: 1.7; }
.article-body h2 {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--text-strong);
  letter-spacing: -0.02em;
  margin: 2.5rem 0 0.75rem;
}
.article-body p { margin: 1rem 0; color: var(--text); }
.article-body ul {
  margin: 1rem 0;
  padding-left: 1.25rem;
}
.article-body li { margin: 0.4rem 0; color: var(--text); }
.article-body blockquote {
  margin: 2rem 0;
  padding: 1.25rem 1.5rem;
  background: var(--surface);
  border-left: 3px solid var(--accent);
  border-radius: 8px;
  font-style: italic;
  color: var(--text);
}
.article-body blockquote cite {
  display: block;
  margin-top: 0.5rem;
  font-style: normal;
  font-size: 0.875rem;
  color: var(--muted);
  font-weight: 600;
}

.related { margin-top: 4rem; }
.related h2 {
  font-size: 1.5rem;
  font-weight: 800;
  margin: 0 0 1.5rem;
  color: var(--text-strong);
  letter-spacing: -0.01em;
}

/* ---------- Static content ---------- */
.static-content { max-width: 760px; }
.static-content .lead {
  font-size: 1.125rem;
  color: var(--muted);
  margin: 0 0 2rem;
}
.static-content h2 {
  font-size: 1.375rem;
  font-weight: 800;
  color: var(--text-strong);
  letter-spacing: -0.01em;
  margin: 2.5rem 0 0.75rem;
}
.static-content p { color: var(--text); margin: 1rem 0; line-height: 1.7; }
.static-content ul { padding-left: 1.25rem; margin: 1rem 0; }
.static-content li { margin: 0.4rem 0; }

/* ---------- FAQ ---------- */
.faq-list { max-width: 800px; }
.faq-item {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  margin-bottom: 0.75rem;
  overflow: hidden;
  transition: border-color 0.15s;
}
.faq-item[open] { border-color: var(--border-strong); }
.faq-item summary {
  cursor: pointer;
  padding: 1.125rem 1.25rem;
  font-weight: 700;
  font-size: 1.0625rem;
  color: var(--text-strong);
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  transition: color 0.15s;
}
.faq-item summary::-webkit-details-marker { display: none; }
.faq-item summary::after {
  content: '+';
  font-family: 'JetBrains Mono', monospace;
  font-size: 1.25rem;
  color: var(--accent);
  transition: transform 0.2s;
  flex-shrink: 0;
}
.faq-item[open] summary::after { content: '−'; }
.faq-item summary:hover { color: var(--accent); }
.faq-answer {
  padding: 0 1.25rem 1.25rem;
  color: var(--muted);
  line-height: 1.6;
}

/* ---------- Contact ---------- */
.contact-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
}
.contact-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.5rem;
  display: flex; flex-direction: column;
  gap: 0.75rem;
}
.contact-card h3 {
  font-size: 1.125rem;
  font-weight: 800;
  color: var(--text-strong);
  letter-spacing: -0.01em;
  margin: 0;
}
.contact-card p { color: var(--muted); font-size: 0.9375rem; margin: 0; flex-grow: 1; }

/* ---------- Footer ---------- */
.site-footer {
  margin-top: 4rem;
  background: linear-gradient(180deg, var(--bg) 0%, #050610 100%);
  border-top: 1px solid var(--border);
  padding: 3rem 0 1.5rem;
}
.footer-grid {
  display: grid;
  grid-template-columns: 1.5fr repeat(3, 1fr);
  gap: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid var(--border);
}
@media (max-width: 760px) { .footer-grid { grid-template-columns: 1fr 1fr; } }
.footer-brand {
  display: inline-flex; align-items: center; gap: 0.625rem;
  font-weight: 900;
  font-size: 1.25rem;
  color: var(--text-strong);
  letter-spacing: -0.02em;
  margin-bottom: 0.5rem;
}
.footer-mark {
  display: inline-flex; align-items: center; justify-content: center;
  width: 32px; height: 32px;
  background: linear-gradient(135deg, var(--accent), #ff8d3a);
  color: #0a0b14;
  font-weight: 900;
  border-radius: 8px;
}
.footer-tag { color: var(--muted); font-size: 0.875rem; line-height: 1.5; margin: 0; }

.site-footer h4 {
  font-size: 0.85rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
  margin: 0 0 0.875rem;
}
.site-footer ul { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 0.4rem; }
.site-footer li a { color: var(--text); font-size: 0.9rem; }
.site-footer li a:hover { color: var(--accent-2); }

.footer-legal {
  padding-top: 1.5rem;
  display: flex; gap: 1rem;
  font-size: 0.8rem;
  color: var(--muted);
  flex-wrap: wrap;
  justify-content: space-between;
}
`
}

// ---------------------------------------------------------------------------
//  JS — interactivity (search, filters, copy, mobile menu)
// ---------------------------------------------------------------------------
function buildJs() {
  return `// FRAG · client-side interactivity (no dependencies)
(function () {
  'use strict';

  // Mobile menu toggle
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('primaryNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Reveal & copy promo codes
  document.querySelectorAll('.btn-copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = btn.getAttribute('data-code');
      if (!code) return;

      // Find paired <code> in the same card / claim block
      var container = btn.closest('.promo-card, .promo-claim, .promo-code-row');
      var codeEl = container ? container.querySelector('[data-code]:not(button)') : null;
      if (codeEl) {
        codeEl.textContent = code;
        codeEl.classList.add('is-revealed');
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(function () {
          btn.textContent = 'Скопировано';
          btn.classList.add('is-copied');
          setTimeout(function () {
            btn.textContent = 'Показать';
            btn.classList.remove('is-copied');
          }, 1800);
        });
      } else {
        btn.textContent = code;
      }
    });
  });

  // Catalog filters and search
  var grid = document.getElementById('catalogGrid');
  var search = document.getElementById('catalogSearch');
  var empty = document.getElementById('catalogEmpty');
  var filterBtns = document.querySelectorAll('.filter-btn');

  if (grid) {
    var currentFilter = 'all';
    var currentQuery = '';

    function applyFilters() {
      var cards = grid.querySelectorAll('.promo-card');
      var visible = 0;
      cards.forEach(function (card) {
        var cat = card.getAttribute('data-category') || '';
        var hay = card.getAttribute('data-search') || '';
        var matchCat = currentFilter === 'all' || cat === currentFilter;
        var matchQuery = !currentQuery || hay.indexOf(currentQuery) !== -1;
        var show = matchCat && matchQuery;
        card.style.display = show ? '' : 'none';
        if (show) visible += 1;
      });
      if (empty) empty.classList.toggle('hidden', visible !== 0);
    }

    filterBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        filterBtns.forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        currentFilter = b.getAttribute('data-filter') || 'all';
        applyFilters();
      });
    });

    if (search) {
      search.addEventListener('input', function () {
        currentQuery = search.value.trim().toLowerCase();
        applyFilters();
      });
    }
  }
})();
`
}

// ---------------------------------------------------------------------------
//  Sitemap & robots
// ---------------------------------------------------------------------------
function buildSitemap() {
  var urls = [
    '/',
    '/promo/',
    '/guides/',
    '/about/',
    '/faq/',
    '/contact/',
    '/privacy/',
    '/terms/',
  ]
  promoCodes.forEach(function (p) {
    urls.push('/promo/' + p.id + '/')
  })
  guides.forEach(function (g) {
    urls.push('/guides/' + g.slug + '/')
  })
  var today = new Date().toISOString().split('T')[0]
  var body = urls
    .map(
      (u) =>
        `  <url>\n    <loc>https://${SITE.domain}${u}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`,
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

function buildRobots() {
  return `User-agent: *\nAllow: /\n\nSitemap: https://${SITE.domain}/sitemap.xml\n`
}

// ---------------------------------------------------------------------------
//  Build everything
// ---------------------------------------------------------------------------
console.log('Building static site for ' + SITE.domain + '…')

// Static assets
write('assets/styles.css', buildCss())
write('assets/app.js', buildJs())
write('robots.txt', buildRobots())
write('sitemap.xml', buildSitemap())

// Top-level pages
write('index.html', pageIndex())
write('promo/index.html', pagePromoList())
write('guides/index.html', pageGuidesList())
write('about/index.html', pageAbout())
write('faq/index.html', pageFaq())
write('contact/index.html', pageContact())
write('privacy/index.html', pagePrivacy())
write('terms/index.html', pageTerms())

// Detail pages
let promoCount = 0
promoCodes.forEach(function (p) {
  write('promo/' + p.id + '/index.html', pagePromoDetail(p))
  promoCount += 1
})
let guidesCount = 0
guides.forEach(function (g) {
  write('guides/' + g.slug + '/index.html', pageGuideDetail(g))
  guidesCount += 1
})

console.log('Done.')
console.log('  promo pages: ' + promoCount + ' (+ catalog)')
console.log('  guide pages: ' + guidesCount + ' (+ index)')
console.log('  static pages: index, about, faq, contact, privacy, terms')
console.log('  output dir: ' + ROOT)
