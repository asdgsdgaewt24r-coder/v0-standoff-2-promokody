/**
 * Static HTML/CSS/JS exporter for the SO2Guide / tulagid.ru landing.
 *
 * Reads the existing TypeScript content modules (promo-codes, news,
 * guides) via `tsx` and emits a fully static site into `./export/`.
 * The output has zero runtime dependencies — copy the folder onto any
 * nginx/Apache server and it works.
 *
 * Usage:
 *   pnpm exec tsx scripts/export-hrc-static.mjs
 * or:
 *   node --import tsx scripts/export-hrc-static.mjs
 *
 * IMPORTANT: this script intentionally does NOT depend on Next.js,
 * React or Tailwind. The portal UI is reimplemented as plain HTML +
 * one hand-written CSS file mirroring the official portal design we
 * use on /hrc (white background, slate borders, blue accent). This is
 * the only way to ship a truly static bundle without a Node runtime.
 */

import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  PROMO_CODES as promoCodes,
  CATEGORIES as PROMO_CATEGORIES,
  RARITIES as PROMO_RARITIES,
} from '../lib/hrc-content/promo-codes.ts'
import { NEWS as news, NEWS_CATEGORIES } from '../lib/hrc-content/news.ts'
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
  name: 'SO2Guide',
  domain: 'tulagid.ru',
  tagline: 'Гайды и промокоды Standoff 2',
  description:
    'Независимый портал по Standoff 2: рабочие промокоды, разборы патчей, тактики, экономика и психология игры. Без регистраций.',
  email: 'editor@tulagid.ru',
}

const NAV = [
  { href: '/', label: 'Главная' },
  { href: '/promo/', label: 'Промокоды' },
  { href: '/news/', label: 'Новости' },
  { href: '/guides/', label: 'Гайды' },
  { href: '/about/', label: 'О проекте' },
  { href: '/faq/', label: 'FAQ' },
]

// ---------------------------------------------------------------------------
//  Tiny escape helper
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
      <span class="logo-mark">SO2</span>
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
      <div class="footer-brand">${esc(SITE.name)}</div>
      <p class="footer-tag">${esc(SITE.tagline)}.<br>Сайт не аффилирован с Axlebolt.</p>
    </div>
    <div>
      <h4>Разделы</h4>
      <ul>
        <li><a href="/promo/">Все промокоды</a></li>
        <li><a href="/news/">Новости Standoff 2</a></li>
        <li><a href="/guides/">Гайды и тактики</a></li>
      </ul>
    </div>
    <div>
      <h4>Информация</h4>
      <ul>
        <li><a href="/about/">О проекте</a></li>
        <li><a href="/faq/">Частые вопросы</a></li>
        <li><a href="/contact/">Связаться с редакцией</a></li>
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
  const fullTitle = title ? `${title} — ${SITE.name}` : SITE.name
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || SITE.description)}" />
<link rel="canonical" href="https://${SITE.domain}${canonical}" />
<meta property="og:title" content="${esc(fullTitle)}" />
<meta property="og:description" content="${esc(description || SITE.description)}" />
<meta property="og:type" content="website" />
<meta property="og:locale" content="ru_RU" />
<meta property="og:site_name" content="${esc(SITE.name)}" />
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
//  Promo helpers
// ---------------------------------------------------------------------------
function categoryLabel(cat) {
  return (PROMO_CATEGORIES[cat] && PROMO_CATEGORIES[cat].label) || cat
}
function rarityLabel(r) {
  return (PROMO_RARITIES[r] && PROMO_RARITIES[r].label) || r
}

function promoTitle(p) {
  // No `title` field in source data — derive from reward + code so the
  // catalog reads naturally ("Голда — AXLEBOLT8") on listings.
  return p.reward
}

function promoCard(p) {
  const cat = categoryLabel(p.category)
  const expires = p.expiresAt ? `до ${fmtDate(p.expiresAt)}` : 'без срока'
  const haystack = [
    p.code,
    p.reward,
    p.description,
    p.category,
    p.rarity,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return `
<article class="promo-card" data-category="${esc(p.category)}" data-search="${esc(haystack)}">
  <div class="promo-card-top">
    <span class="badge badge-${esc(p.category)}">${esc(cat)}</span>
    <span class="badge badge-${esc(p.rarity)}">${esc(rarityLabel(p.rarity))}</span>
  </div>
  <h3 class="promo-title"><a href="/promo/${esc(p.id)}/">${esc(promoTitle(p))}</a></h3>
  <p class="promo-reward">${esc(p.description.slice(0, 120))}${p.description.length > 120 ? '…' : ''}</p>
  <div class="promo-code-row">
    <code class="promo-code" data-code="${esc(p.code)}">${'•'.repeat(
      Math.min(10, p.code.length),
    )}</code>
    <button class="btn btn-primary btn-copy" type="button" data-code="${esc(
      p.code,
    )}">Показать код</button>
  </div>
  <div class="promo-meta">
    <span>${esc(expires)}</span>
    <a href="/promo/${esc(p.id)}/" class="link-arrow">Подробнее →</a>
  </div>
</article>`
}

function newsCard(n) {
  const catLabel = NEWS_CATEGORIES[n.category] || n.category
  return `
<a class="article-card" href="/news/${esc(n.slug)}/">
  <div class="card-meta">${esc(fmtDate(n.publishedAt))} · ${esc(catLabel)} · ${esc(n.readMinutes)} мин</div>
  <h3 class="card-title">${esc(n.title)}</h3>
  <p class="card-excerpt">${esc(n.summary)}</p>
</a>`
}

function guideCard(g) {
  const diff = (DIFFICULTIES[g.difficulty] && DIFFICULTIES[g.difficulty].label) || g.difficulty
  const topic = TOPICS[g.topic] || g.topic
  return `
<a class="article-card" href="/guides/${esc(g.slug)}/">
  <div class="card-meta">${esc(diff)} · ${esc(topic)} · ${esc(g.readMinutes)} мин</div>
  <h3 class="card-title">${esc(g.title)}</h3>
  <p class="card-excerpt">${esc(g.summary)}</p>
</a>`
}

// ---------------------------------------------------------------------------
//  Article body renderer (matches NewsBlock shape: h | p | list | quote)
// ---------------------------------------------------------------------------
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
  // No `verified` flag in source data — show the most recently added.
  const top = [...promoCodes]
    .sort((a, b) => +new Date(b.addedAt) - +new Date(a.addedAt))
    .slice(0, 6)
  const fresh = [...news]
    .sort((a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt))
    .slice(0, 4)
  const popular = guides.slice(0, 4)
  return page({
    title: 'Промокоды и гайды Standoff 2',
    description: SITE.description,
    active: '/',
    canonical: '/',
    body: `
<section class="hero">
  <div class="container hero-inner">
    <div>
      <p class="eyebrow">Информационный портал</p>
      <h1>${esc(SITE.tagline)}</h1>
      <p class="lead">Рабочие промокоды на голду, кейсы и скины, разборы патчей, тактики по картам Sandstone, Province и Sakura, а также гайды по экономике и стрельбе.</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="/promo/">Все промокоды</a>
        <a class="btn btn-ghost" href="/guides/">Открыть гайды</a>
      </div>
    </div>
    <div class="hero-stats">
      <div><strong>${promoCodes.length}</strong><span>промокодов</span></div>
      <div><strong>${news.length}</strong><span>новостей</span></div>
      <div><strong>${guides.length}</strong><span>гайдов</span></div>
    </div>
  </div>
</section>

<section class="container section">
  <div class="section-head">
    <h2>Свежие промокоды</h2>
    <a href="/promo/" class="link-arrow">Каталог →</a>
  </div>
  <div class="grid grid-promo">${top.map(promoCard).join('')}</div>
</section>

<section class="container section">
  <div class="section-head">
    <h2>Новости Standoff 2</h2>
    <a href="/news/" class="link-arrow">Все новости →</a>
  </div>
  <div class="grid grid-cards">${fresh.map(newsCard).join('')}</div>
</section>

<section class="container section">
  <div class="section-head">
    <h2>Популярные гайды</h2>
    <a href="/guides/" class="link-arrow">Все гайды →</a>
  </div>
  <div class="grid grid-cards">${popular.map(guideCard).join('')}</div>
</section>

<section class="container section">
  <div class="cta-banner">
    <h2>Не пропускайте обновления Standoff 2</h2>
    <p>Команда ${esc(SITE.name)} следит за патчами Axlebolt, проверяет промокоды и публикует тактики каждую неделю.</p>
    <a class="btn btn-primary" href="/news/">Читать ленту новостей</a>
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
        `<button class="filter-btn${c === 'all' ? ' is-active' : ''}" data-filter="${esc(
          c,
        )}">${esc(c === 'all' ? 'Все' : categoryLabel(c))}</button>`,
    )
    .join('')
  return page({
    title: 'Каталог промокодов Standoff 2',
    description:
      'Все рабочие промокоды Standoff 2: на голду, кейсы, скины, элементы боевого пропуска и редкое оружие.',
    active: '/promo/',
    canonical: '/promo/',
    body: `
<section class="page-head container">
  <p class="eyebrow">Каталог</p>
  <h1>Промокоды Standoff 2</h1>
  <p class="lead">${promoCodes.length} активных промокодов. Каждый код проверяется редакцией ${esc(SITE.name)} перед публикацией.</p>
</section>
<section class="container section">
  <div class="catalog-controls">
    <div class="filter-row">${buttons}</div>
    <input type="search" id="catalogSearch" class="catalog-search" placeholder="Поиск по награде, оружию, карте…" />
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
      <span class="badge badge-${esc(p.category)}">${esc(categoryLabel(p.category))}</span>
      <span class="badge badge-${esc(p.rarity)}">${esc(rarityLabel(p.rarity))}</span>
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
      <button class="btn btn-primary btn-copy btn-lg" type="button" data-code="${esc(
        p.code,
      )}">Показать код</button>
    </div>

    <h2>Что вы получите</h2>
    <p>${esc(p.reward)}</p>

    <h2>Как активировать в Standoff 2</h2>
    <ol class="steps">
      ${p.howToUse.map((s) => `<li>${esc(s)}</li>`).join('\n      ')}
    </ol>

    ${p.expiresAt ? `<p class="info">Действует до <strong>${esc(fmtDate(p.expiresAt))}</strong>. После этой даты код может быть деактивирован Axlebolt.</p>` : ''}

    <p class="muted">Добавлен в каталог: ${esc(fmtDate(p.addedAt))}.</p>
  </article>

  <aside class="related">
    <h2>Другие промокоды</h2>
    <div class="grid grid-promo">${others.map(promoCard).join('')}</div>
  </aside>
</section>
`,
  })
}

function pageNewsList() {
  const sorted = [...news].sort(
    (a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt),
  )
  return page({
    title: 'Новости Standoff 2',
    description:
      'Последние новости Standoff 2: обновления Axlebolt, патчи, киберспортивные турниры, новые карты и оружие.',
    active: '/news/',
    canonical: '/news/',
    body: `
<section class="page-head container">
  <p class="eyebrow">Лента</p>
  <h1>Новости Standoff 2</h1>
  <p class="lead">Что нового в игре: патчи, турниры, обновления карт, изменения экономики.</p>
</section>
<section class="container section">
  <div class="grid grid-cards">${sorted.map(newsCard).join('')}</div>
</section>
`,
  })
}

function pageNewsDetail(n) {
  const related = news.filter((x) => x.slug !== n.slug).slice(0, 3)
  const catLabel = NEWS_CATEGORIES[n.category] || n.category
  return page({
    title: n.title,
    description: n.summary,
    active: '/news/',
    canonical: `/news/${n.slug}/`,
    body: `
<section class="container section">
  <nav class="breadcrumb"><a href="/news/">← Лента новостей</a></nav>
  <article class="article">
    <header>
      <p class="article-meta">${esc(fmtDate(n.publishedAt))} · ${esc(catLabel)} · ${esc(n.readMinutes)} мин чтения</p>
      <h1>${esc(n.title)}</h1>
      <p class="lead">${esc(n.summary)}</p>
    </header>
    <div class="article-body">${renderBlocks(n.body)}</div>
  </article>

  <aside class="related">
    <h2>Ещё новости</h2>
    <div class="grid grid-cards">${related.map(newsCard).join('')}</div>
  </aside>
</section>
`,
  })
}

function pageGuidesList() {
  return page({
    title: 'Гайды и тактики Standoff 2',
    description:
      'Гайды по Standoff 2: как поднять ранг, экономика раундов, лучшие настройки прицела и чувствительности, тактики на картах.',
    active: '/guides/',
    canonical: '/guides/',
    body: `
<section class="page-head container">
  <p class="eyebrow">Обучение</p>
  <h1>Гайды по Standoff 2</h1>
  <p class="lead">Разборы тактик, экономики, настроек и психологии игры. Пишет редакция ${esc(SITE.name)}.</p>
</section>
<section class="container section">
  <div class="grid grid-cards">${guides.map(guideCard).join('')}</div>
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
      <p class="article-meta">${esc(diff)} · ${esc(topic)} · ${esc(g.readMinutes)} мин чтения</p>
      <h1>${esc(g.title)}</h1>
      <p class="lead">${esc(g.summary)}</p>
    </header>
    <div class="article-body">${renderBlocks(g.body)}</div>
  </article>

  <aside class="related">
    <h2>Похожие гайды</h2>
    <div class="grid grid-cards">${related.map(guideCard).join('')}</div>
  </aside>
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
<section class="page-head container">
  <p class="eyebrow">О нас</p>
  <h1>О проекте ${esc(SITE.name)}</h1>
</section>
<section class="container section static-content">
  <p>${esc(SITE.name)} — независимый информационный портал, посвящённый игре Standoff 2 от студии Axlebolt. Мы не связаны с разработчиком и не получаем от него вознаграждения за публикации.</p>
  <h2>Что мы делаем</h2>
  <ul>
    <li>Публикуем актуальные промокоды на голду, кейсы и скины.</li>
    <li>Освещаем патчи, обновления карт и кибертурниры.</li>
    <li>Пишем гайды по тактикам, экономике, настройкам и оружию.</li>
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
      a: 'Да. Каждый код перед публикацией проверяется редакцией на реальном аккаунте Standoff 2. Если код перестал работать — напишите нам, мы пометим его как истёкший.',
    },
    {
      q: 'Где вводить промокод в Standoff 2?',
      a: 'В главном меню откройте «Магазин», затем нажмите на значок подарка в правом верхнем углу экрана магазина. В появившемся окне введите код и нажмите «Активировать».',
    },
    {
      q: 'Почему мой промокод не сработал?',
      a: 'Возможные причины: код устарел, вы уже активировали его на этом аккаунте, или код был выдан только для определённого региона. Проверьте срок действия на странице кода.',
    },
    {
      q: 'Как часто обновляются промокоды?',
      a: 'Раздел обновляется несколько раз в неделю. Самые актуальные коды публикуются в день анонса от Axlebolt и помечаются меткой «Проверен».',
    },
    {
      q: 'Сайт связан с Axlebolt?',
      a: `Нет. ${SITE.name} — независимый проект. Standoff 2 является товарным знаком Axlebolt Ltd.`,
    },
    {
      q: 'Можно ли публиковать ваши материалы?',
      a: 'Можно при указании активной ссылки на источник. Для синдикации больших объёмов свяжитесь с редакцией.',
    },
  ]
  return page({
    title: 'Частые вопросы',
    description: 'Ответы на популярные вопросы о промокодах Standoff 2 и работе портала SO2Guide.',
    active: '/faq/',
    canonical: '/faq/',
    body: `
<section class="page-head container">
  <p class="eyebrow">Помощь</p>
  <h1>Частые вопросы</h1>
</section>
<section class="container section">
  <div class="faq-list">
    ${items
      .map(
        (it) => `
    <details class="faq-item">
      <summary>${esc(it.q)}</summary>
      <div>${esc(it.a)}</div>
    </details>`,
      )
      .join('')}
  </div>
</section>
`,
  })
}

function pageContact() {
  return page({
    title: 'Контакты',
    description: 'Связаться с редакцией SO2Guide.',
    active: '/contact/',
    canonical: '/contact/',
    body: `
<section class="page-head container">
  <p class="eyebrow">Связь</p>
  <h1>Связаться с редакцией</h1>
  <p class="lead">Сообщите о неработающем промокоде, ошибке в материале или предложите тему для публикации.</p>
</section>
<section class="container section">
  <div class="contact-grid">
    <div class="contact-card">
      <h3>Электронная почта</h3>
      <p>Основной канал связи. Отвечаем в течение 1–2 рабочих дней.</p>
      <a href="mailto:${esc(SITE.email)}" class="btn btn-primary">${esc(SITE.email)}</a>
    </div>
    <div class="contact-card">
      <h3>Сообщить об ошибке в промокоде</h3>
      <p>Если код не активируется — пришлите ID кода и описание ошибки на ту же почту с темой «Промокод не работает».</p>
    </div>
    <div class="contact-card">
      <h3>Сотрудничество</h3>
      <p>Партнёрские материалы, перепечатки, реклама — отправляйте предложение с темой «Сотрудничество».</p>
    </div>
  </div>
</section>
`,
  })
}

function pagePrivacy() {
  return page({
    title: 'Политика конфиденциальности',
    description: 'Политика конфиденциальности портала SO2Guide.',
    active: '/privacy/',
    canonical: '/privacy/',
    body: `
<section class="page-head container">
  <p class="eyebrow">Документ</p>
  <h1>Политика конфиденциальности</h1>
  <p class="muted">Действует с ${esc(fmtDate(new Date().toISOString()))}.</p>
</section>
<section class="container section static-content">
  <h2>1. Какие данные мы собираем</h2>
  <p>${esc(SITE.name)} не требует регистрации. Мы автоматически собираем технические данные: IP-адрес, тип устройства, страницы посещения и источник перехода. Эти данные используются исключительно для статистики и защиты от ботов.</p>
  <h2>2. Cookies</h2>
  <p>Мы используем технические cookies для работы интерфейса (сохранение фильтров каталога, состояние мобильного меню). Аналитические cookies используются только в обезличенной форме.</p>
  <h2>3. Передача третьим лицам</h2>
  <p>Мы не передаём собранные данные третьим лицам, кроме случаев, предусмотренных законодательством Российской Федерации.</p>
  <h2>4. Хранение</h2>
  <p>Технические логи хранятся не более 90 дней. По истечении срока данные удаляются.</p>
  <h2>5. Контакт</h2>
  <p>Запросы по обработке персональных данных направляйте на <a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a>.</p>
</section>
`,
  })
}

function pageTerms() {
  return page({
    title: 'Пользовательское соглашение',
    description: 'Условия использования портала SO2Guide.',
    active: '/terms/',
    canonical: '/terms/',
    body: `
<section class="page-head container">
  <p class="eyebrow">Документ</p>
  <h1>Пользовательское соглашение</h1>
  <p class="muted">Действует с ${esc(fmtDate(new Date().toISOString()))}.</p>
</section>
<section class="container section static-content">
  <h2>1. Назначение сайта</h2>
  <p>${esc(SITE.name)} (${esc(SITE.domain)}) — информационный ресурс. Мы публикуем сведения о промокодах, новостях и тактиках по игре Standoff 2.</p>
  <h2>2. Отношения с правообладателем</h2>
  <p>Standoff 2 — товарный знак Axlebolt Ltd. ${esc(SITE.name)} не является частью студии Axlebolt и не имеет с ней официальных отношений. Все материалы публикуются в информационных целях.</p>
  <h2>3. Использование промокодов</h2>
  <p>Промокоды действительны только при соблюдении правил их использования, установленных Axlebolt. Окончательное решение об активации принимает разработчик игры.</p>
  <h2>4. Ответственность</h2>
  <p>Редакция прилагает усилия для проверки публикуемой информации, но не гарантирует её актуальность в любой момент времени. Использование материалов — на собственный риск читателя.</p>
  <h2>5. Запрещённый контент</h2>
  <p>Запрещено использовать сайт для распространения читов, программ для накрутки рейтинга и иных нарушений правил Axlebolt.</p>
  <h2>6. Изменения</h2>
  <p>Редакция оставляет за собой право обновлять условия. Актуальная версия всегда доступна по адресу <a href="/terms/">${esc(SITE.domain)}/terms/</a>.</p>
</section>
`,
  })
}

// ---------------------------------------------------------------------------
//  CSS
// ---------------------------------------------------------------------------
const CSS = `
/* SO2Guide — official portal style. White background, slate borders,
   blue accent. No tailwind, no frameworks — vanilla CSS only. */
*, *::before, *::after { box-sizing: border-box; }
:root {
  --c-bg: #ffffff;
  --c-bg-alt: #f8fafc;
  --c-text: #0f172a;
  --c-muted: #64748b;
  --c-border: #e2e8f0;
  --c-accent: #2563eb;
  --c-accent-hover: #1d4ed8;
  --c-success: #16a34a;
  --c-danger: #dc2626;
  --radius: 8px;
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, .04);
  --shadow-md: 0 4px 14px rgba(15, 23, 42, .08);
  --container: 1200px;
}
html, body { margin: 0; padding: 0; }
body {
  font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto,
    "Helvetica Neue", Arial, sans-serif;
  font-size: 16px;
  line-height: 1.55;
  color: var(--c-text);
  background: var(--c-bg);
  -webkit-font-smoothing: antialiased;
}
img { max-width: 100%; display: block; }
a { color: var(--c-accent); text-decoration: none; }
a:hover { color: var(--c-accent-hover); }
.container { max-width: var(--container); margin: 0 auto; padding: 0 24px; }
.eyebrow { font-size: 12px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--c-accent); margin: 0 0 12px; }
.muted { color: var(--c-muted); font-size: 14px; }
.lead { color: #334155; font-size: 18px; line-height: 1.6; max-width: 680px; }
.hidden { display: none !important; }

/* HEADER */
.site-header { background: #fff; border-bottom: 1px solid var(--c-border); position: sticky; top: 0; z-index: 50; }
.header-inner { display: flex; align-items: center; justify-content: space-between; padding: 16px 24px; gap: 24px; }
.logo { display: flex; align-items: center; gap: 12px; }
.logo-mark { background: var(--c-accent); color: #fff; font-weight: 800; padding: 8px 10px; border-radius: 6px; font-size: 14px; letter-spacing: .04em; }
.logo-text { display: flex; flex-direction: column; line-height: 1; }
.logo-name { font-weight: 700; color: var(--c-text); font-size: 16px; }
.logo-sub { font-size: 11px; color: var(--c-muted); margin-top: 4px; }
.primary-nav { display: flex; gap: 4px; }
.nav-link { color: #334155; padding: 8px 12px; border-radius: 6px; font-size: 14px; font-weight: 500; }
.nav-link:hover { background: var(--c-bg-alt); color: var(--c-text); }
.nav-link.is-active { background: var(--c-bg-alt); color: var(--c-accent); }
.menu-toggle { display: none; background: none; border: 1px solid var(--c-border); border-radius: 6px; padding: 8px; cursor: pointer; }
.menu-toggle span { display: block; width: 18px; height: 2px; background: var(--c-text); margin: 3px 0; }

@media (max-width: 860px) {
  .menu-toggle { display: block; }
  .primary-nav { display: none; position: absolute; top: 100%; left: 0; right: 0; background: #fff; border-bottom: 1px solid var(--c-border); flex-direction: column; padding: 12px 24px; gap: 0; }
  .primary-nav.is-open { display: flex; }
  .nav-link { padding: 12px 8px; border-radius: 0; border-bottom: 1px solid var(--c-border); }
  .nav-link:last-child { border-bottom: none; }
}

/* HERO */
.hero { background: linear-gradient(180deg, var(--c-bg-alt) 0%, #fff 100%); border-bottom: 1px solid var(--c-border); padding: 64px 0 56px; }
.hero-inner { display: grid; grid-template-columns: 1fr auto; gap: 48px; align-items: center; }
.hero h1 { font-size: 44px; line-height: 1.15; margin: 0 0 16px; letter-spacing: -.02em; }
.hero-actions { display: flex; gap: 12px; margin-top: 24px; flex-wrap: wrap; }
.hero-stats { display: grid; grid-template-columns: repeat(3, auto); gap: 24px; }
.hero-stats > div { display: flex; flex-direction: column; align-items: center; padding: 16px 24px; border: 1px solid var(--c-border); border-radius: var(--radius); background: #fff; min-width: 110px; }
.hero-stats strong { font-size: 28px; color: var(--c-text); }
.hero-stats span { font-size: 12px; color: var(--c-muted); margin-top: 4px; }

@media (max-width: 860px) {
  .hero { padding: 40px 0; }
  .hero h1 { font-size: 30px; }
  .hero-inner { grid-template-columns: 1fr; }
  .hero-stats { grid-template-columns: repeat(3, 1fr); }
  .hero-stats > div { padding: 12px; min-width: 0; }
  .hero-stats strong { font-size: 20px; }
}

/* SECTIONS */
.section { padding: 56px 0; }
.section-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; gap: 16px; flex-wrap: wrap; }
.section-head h2 { margin: 0; font-size: 26px; letter-spacing: -.01em; }
.link-arrow { font-weight: 500; font-size: 14px; }

.page-head { padding: 48px 24px 24px; }
.page-head h1 { margin: 0 0 12px; font-size: 36px; letter-spacing: -.02em; }
@media (max-width: 860px) { .page-head h1 { font-size: 26px; } }

/* GRIDS */
.grid { display: grid; gap: 20px; }
.grid-promo { grid-template-columns: repeat(3, 1fr); }
.grid-cards { grid-template-columns: repeat(3, 1fr); }
@media (max-width: 980px) { .grid-promo, .grid-cards { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px) { .grid-promo, .grid-cards { grid-template-columns: 1fr; } }

/* PROMO CARD */
.promo-card { background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); padding: 20px; display: flex; flex-direction: column; gap: 14px; transition: border-color .15s, box-shadow .15s; }
.promo-card:hover { border-color: #cbd5e1; box-shadow: var(--shadow-md); }
.promo-card-top { display: flex; gap: 8px; flex-wrap: wrap; }
.promo-title { margin: 0; font-size: 17px; line-height: 1.3; }
.promo-title a { color: var(--c-text); }
.promo-title a:hover { color: var(--c-accent); }
.promo-reward { margin: 0; color: var(--c-muted); font-size: 14px; }
.promo-code-row { display: flex; gap: 8px; align-items: center; padding: 12px; background: var(--c-bg-alt); border-radius: 6px; border: 1px dashed var(--c-border); }
.promo-code { flex: 1; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; letter-spacing: .08em; color: var(--c-text); user-select: all; }
.promo-meta { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: var(--c-muted); margin-top: auto; padding-top: 4px; }

.badge { display: inline-block; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; letter-spacing: .03em; }
.badge-gold { background: #fef3c7; color: #92400e; }
.badge-skin { background: #ede9fe; color: #6d28d9; }
.badge-case { background: #dbeafe; color: #1e40af; }
.badge-free { background: #dcfce7; color: #166534; }
.badge-pass { background: #ffedd5; color: #9a3412; }
.badge-weapon { background: #fee2e2; color: #991b1b; }
.badge-verified { background: #dcfce7; color: var(--c-success); display: inline-flex; align-items: center; gap: 4px; }
.badge-verified::before { content: "✓"; font-weight: 700; }

/* BUTTONS */
.btn { display: inline-flex; align-items: center; justify-content: center; padding: 10px 18px; border-radius: 6px; border: 1px solid transparent; font-weight: 600; font-size: 14px; cursor: pointer; transition: background .15s, color .15s, border-color .15s; text-decoration: none; }
.btn-primary { background: var(--c-accent); color: #fff; }
.btn-primary:hover { background: var(--c-accent-hover); color: #fff; }
.btn-ghost { background: #fff; color: var(--c-text); border-color: var(--c-border); }
.btn-ghost:hover { background: var(--c-bg-alt); color: var(--c-text); }
.btn-lg { padding: 14px 24px; font-size: 15px; }
.btn-copy.is-copied { background: var(--c-success); }

/* CARD (article) */
.article-card { display: flex; flex-direction: column; gap: 8px; padding: 20px; background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); color: var(--c-text); transition: border-color .15s, box-shadow .15s; }
.article-card:hover { border-color: #cbd5e1; box-shadow: var(--shadow-md); color: var(--c-text); }
.card-emoji { font-size: 32px; margin-bottom: 4px; }
.card-meta { font-size: 12px; color: var(--c-muted); }
.card-title { margin: 4px 0 0; font-size: 17px; line-height: 1.3; }
.card-excerpt { margin: 4px 0 0; font-size: 14px; color: #475569; line-height: 1.55; }

/* CATALOG */
.catalog-controls { display: flex; gap: 16px; justify-content: space-between; align-items: center; margin-bottom: 28px; flex-wrap: wrap; }
.filter-row { display: flex; gap: 6px; flex-wrap: wrap; }
.filter-btn { background: #fff; border: 1px solid var(--c-border); padding: 8px 14px; border-radius: 6px; font-size: 13px; font-weight: 500; cursor: pointer; color: #334155; }
.filter-btn:hover { border-color: #cbd5e1; }
.filter-btn.is-active { background: var(--c-accent); color: #fff; border-color: var(--c-accent); }
.catalog-search { background: #fff; border: 1px solid var(--c-border); padding: 10px 14px; border-radius: 6px; font-size: 14px; min-width: 240px; outline: none; }
.catalog-search:focus { border-color: var(--c-accent); }
.empty-state { text-align: center; padding: 48px 16px; color: var(--c-muted); }

/* PROMO DETAIL */
.breadcrumb { margin-bottom: 24px; font-size: 14px; }
.breadcrumb a { color: var(--c-muted); }
.breadcrumb a:hover { color: var(--c-accent); }
.promo-detail header { display: flex; flex-direction: column; gap: 8px; align-items: flex-start; }
.promo-detail header h1 { margin: 8px 0 0; font-size: 32px; letter-spacing: -.02em; }
.promo-claim { display: flex; gap: 16px; align-items: center; padding: 24px; background: var(--c-bg-alt); border: 1px solid var(--c-border); border-radius: var(--radius); margin: 32px 0; flex-wrap: wrap; }
.promo-code-block { display: flex; flex-direction: column; gap: 6px; flex: 1; }
.promo-code-label { font-size: 11px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--c-muted); }
.promo-code-big { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 22px; letter-spacing: .12em; color: var(--c-text); user-select: all; }
.steps { padding-left: 24px; }
.steps li { margin-bottom: 10px; }
.info { background: #eff6ff; border-left: 3px solid var(--c-accent); padding: 14px 16px; border-radius: 4px; color: #1e3a8a; font-size: 14px; margin: 24px 0; }

/* ARTICLE */
.article header { margin-bottom: 32px; }
.article header h1 { margin: 8px 0 12px; font-size: 34px; letter-spacing: -.02em; line-height: 1.2; }
.article-meta { font-size: 13px; color: var(--c-muted); margin: 0; }
.article-body { font-size: 17px; line-height: 1.7; color: #1e293b; }
.article-body h2 { margin-top: 36px; font-size: 22px; letter-spacing: -.01em; }
.article-body p { margin: 16px 0; }
.article-body ul { margin: 16px 0; padding-left: 24px; }
.article-body li { margin-bottom: 6px; }
.article-body blockquote { margin: 24px 0; padding: 16px 20px; background: var(--c-bg-alt); border-left: 3px solid var(--c-accent); border-radius: 4px; color: #334155; font-style: italic; }
.article-body pre { background: #0f172a; color: #f1f5f9; padding: 16px; border-radius: 6px; overflow-x: auto; font-size: 14px; }
.article-body code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }

.related { margin-top: 64px; padding-top: 32px; border-top: 1px solid var(--c-border); }
.related h2 { margin: 0 0 24px; font-size: 22px; }

/* STATIC PAGES */
.static-content { font-size: 16px; line-height: 1.7; color: #1e293b; max-width: 760px; }
.static-content h2 { margin-top: 32px; font-size: 22px; }
.static-content ul { padding-left: 24px; }
.static-content li { margin-bottom: 8px; }

/* FAQ */
.faq-list { display: flex; flex-direction: column; gap: 8px; max-width: 800px; }
.faq-item { background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); padding: 16px 20px; }
.faq-item summary { cursor: pointer; font-weight: 600; color: var(--c-text); list-style: none; display: flex; justify-content: space-between; align-items: center; }
.faq-item summary::-webkit-details-marker { display: none; }
.faq-item summary::after { content: "+"; font-size: 24px; color: var(--c-muted); font-weight: 400; line-height: 1; }
.faq-item[open] summary::after { content: "−"; }
.faq-item > div { margin-top: 12px; color: #475569; line-height: 1.6; }

/* CONTACT */
.contact-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.contact-card { background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); padding: 24px; }
.contact-card h3 { margin: 0 0 8px; font-size: 17px; }
.contact-card p { margin: 0 0 16px; color: #475569; font-size: 14px; }
@media (max-width: 860px) { .contact-grid { grid-template-columns: 1fr; } }

/* CTA BANNER */
.cta-banner { background: var(--c-accent); color: #fff; border-radius: var(--radius); padding: 48px 40px; text-align: center; }
.cta-banner h2 { margin: 0 0 12px; font-size: 26px; color: #fff; letter-spacing: -.01em; }
.cta-banner p { margin: 0 auto 24px; max-width: 540px; color: rgba(255, 255, 255, .9); }
.cta-banner .btn { background: #fff; color: var(--c-accent); }
.cta-banner .btn:hover { background: #f1f5f9; color: var(--c-accent-hover); }

/* FOOTER */
.site-footer { background: var(--c-bg-alt); border-top: 1px solid var(--c-border); padding: 48px 0 24px; margin-top: 64px; color: #475569; }
.footer-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 32px; padding-bottom: 32px; border-bottom: 1px solid var(--c-border); }
.footer-brand { font-size: 18px; font-weight: 700; color: var(--c-text); margin-bottom: 8px; }
.footer-tag { font-size: 13px; color: var(--c-muted); margin: 0; }
.site-footer h4 { margin: 0 0 12px; font-size: 13px; font-weight: 600; color: var(--c-text); text-transform: uppercase; letter-spacing: .04em; }
.site-footer ul { list-style: none; padding: 0; margin: 0; }
.site-footer li { margin-bottom: 8px; }
.site-footer a { color: #475569; font-size: 14px; }
.site-footer a:hover { color: var(--c-accent); }
.footer-legal { display: flex; justify-content: space-between; padding-top: 24px; font-size: 12px; color: var(--c-muted); flex-wrap: wrap; gap: 12px; }
@media (max-width: 860px) {
  .footer-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 480px) {
  .footer-grid { grid-template-columns: 1fr; }
}
`

// ---------------------------------------------------------------------------
//  Client-side JS
// ---------------------------------------------------------------------------
const JS = `
// SO2Guide — minimal client-side runtime.
// Handles: copy promo code on click, catalog filtering/search, mobile menu.
(function () {
  // Mobile menu
  var t = document.getElementById('menuToggle');
  var n = document.getElementById('primaryNav');
  if (t && n) {
    t.addEventListener('click', function () {
      var open = n.classList.toggle('is-open');
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Copy promo code
  document.querySelectorAll('.btn-copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var code = btn.getAttribute('data-code');
      if (!code) return;
      var card = btn.closest('.promo-card, .promo-claim');
      var codeEl = card ? card.querySelector('.promo-code, .promo-code-big') : null;
      // Reveal code
      if (codeEl) codeEl.textContent = code;
      // Copy to clipboard with fallback
      var done = function () {
        var orig = btn.textContent;
        btn.textContent = 'Скопировано';
        btn.classList.add('is-copied');
        setTimeout(function () {
          btn.textContent = orig;
          btn.classList.remove('is-copied');
        }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(done, done);
      } else {
        // Legacy fallback
        var ta = document.createElement('textarea');
        ta.value = code;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        done();
      }
    });
  });

  // Catalog filtering
  var grid = document.getElementById('catalogGrid');
  var empty = document.getElementById('catalogEmpty');
  var search = document.getElementById('catalogSearch');
  var filterBtns = document.querySelectorAll('.filter-btn');
  var activeFilter = 'all';

  function applyFilters() {
    if (!grid) return;
    var q = (search && search.value || '').trim().toLowerCase();
    var visible = 0;
    grid.querySelectorAll('.promo-card').forEach(function (card) {
      var cat = card.getAttribute('data-category') || '';
      var hay = card.getAttribute('data-search') || '';
      var byCat = activeFilter === 'all' || cat === activeFilter;
      var byQ = !q || hay.indexOf(q) !== -1;
      var show = byCat && byQ;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (empty) empty.classList.toggle('hidden', visible !== 0);
  }

  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      filterBtns.forEach(function (x) { x.classList.remove('is-active'); });
      b.classList.add('is-active');
      activeFilter = b.getAttribute('data-filter') || 'all';
      applyFilters();
    });
  });
  if (search) search.addEventListener('input', applyFilters);
})();
`

// ---------------------------------------------------------------------------
//  Write helpers
// ---------------------------------------------------------------------------
function writePage(relPath, html) {
  const out = join(ROOT, relPath, 'index.html')
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, html, 'utf8')
}

function writeRoot(name, content) {
  writeFileSync(join(ROOT, name), content, 'utf8')
}

// ---------------------------------------------------------------------------
//  Generate
// ---------------------------------------------------------------------------
console.log('[export] start')

writeRoot('assets/styles.css', CSS)
writeRoot('assets/app.js', JS)

writeFileSync(join(ROOT, 'index.html'), pageIndex(), 'utf8')

writePage('promo', pagePromoList())
for (const p of promoCodes) writePage(`promo/${p.id}`, pagePromoDetail(p))

writePage('news', pageNewsList())
for (const n of news) writePage(`news/${n.slug}`, pageNewsDetail(n))

writePage('guides', pageGuidesList())
for (const g of guides) writePage(`guides/${g.slug}`, pageGuideDetail(g))

writePage('about', pageAbout())
writePage('faq', pageFaq())
writePage('contact', pageContact())
writePage('privacy', pagePrivacy())
writePage('terms', pageTerms())

// Sitemap & robots for SEO on the static host
const allUrls = [
  '/',
  '/promo/', '/news/', '/guides/',
  '/about/', '/faq/', '/contact/', '/privacy/', '/terms/',
  ...promoCodes.map((p) => `/promo/${p.id}/`),
  ...news.map((n) => `/news/${n.slug}/`),
  ...guides.map((g) => `/guides/${g.slug}/`),
]
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  allUrls
    .map((u) => `  <url><loc>https://${SITE.domain}${u}</loc></url>`)
    .join('\n') +
  '\n</urlset>\n'
writeRoot('sitemap.xml', sitemap)
writeRoot(
  'robots.txt',
  `User-agent: *\nAllow: /\nSitemap: https://${SITE.domain}/sitemap.xml\n`,
)

console.log('[export] done. Output:', ROOT)
console.log('[export] pages:', allUrls.length, '| promo:', promoCodes.length, '| news:', news.length, '| guides:', guides.length)
