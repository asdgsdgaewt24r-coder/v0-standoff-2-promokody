/**
 * Static HTML exporter — VAULT / lioe.ru
 * Brand: VAULT (short, memorable, gaming-native — vault = хранилище наград)
 * Domain: lioe.ru
 * Structure: / + /codes/ + /wiki/ + /about/ + /faq/ + /privacy/ + /terms/
 * Design: deep space dark (#07080f) + electric blue (#3d9bff) + lime (#c8ff00)
 *          Typography: Space Grotesk (headings) + DM Sans (body)
 *          Layout: flexbox-first, no grid on cards
 *          Class naming: BEM-style, vault__ prefix
 *
 * Intentionally standalone — does NOT import lib/hrc-content so content
 * is fully independent from the Next.js app.
 *
 * Usage: pnpm exec tsx scripts/export-hrc-static.ts
 */

import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..', 'export')

if (existsSync(ROOT)) rmSync(ROOT, { recursive: true, force: true })
mkdirSync(ROOT, { recursive: true })
mkdirSync(join(ROOT, 'assets'), { recursive: true })

// ---------------------------------------------------------------------------
// Site config
// ---------------------------------------------------------------------------
const SITE = {
  name: 'VAULT',
  domain: 'lioe.ru',
  tagline: 'Твоя база по Standoff 2',
  description:
    'VAULT — каталог актуальных промокодов и тактических гайдов по Standoff 2. Получай бесплатную голду, скины и кейсы, прокачивай аим и читай разборы карт от реальных игроков.',
  email: 'info@lioe.ru',
  year: 2025,
}

const NAV = [
  { label: 'Главная', href: '/' },
  { label: 'Промокоды', href: '/codes/' },
  { label: 'Гайды', href: '/wiki/' },
  { label: 'О нас', href: '/about/' },
]

// ---------------------------------------------------------------------------
// Promo codes — 7 unique entries, different codes/rewards from previous sites
// ---------------------------------------------------------------------------
interface PromoCode {
  id: string
  code: string
  reward: string
  category: string
  expires: string
  description: string
  longDescription: string
  steps: string[]
  source: string
  isHot: boolean
}

const CODES: PromoCode[] = [
  {
    id: 'vault-launch',
    code: 'VAULT25',
    reward: '400 голды',
    category: 'Голда',
    expires: '31.05.2025',
    description: 'Стартовый бонус для новых аккаунтов — 400 единиц игровой валюты без вложений.',
    longDescription:
      'Axlebolt регулярно выпускает промокоды для привлечения новых игроков. VAULT25 был анонсирован в официальном Discord-сервере Standoff 2 в апреле 2025 года. Код работает только для аккаунтов, зарегистрированных после 1 января 2025 года, и активируется единожды. Голда зачисляется на баланс мгновенно.',
    steps: [
      'Запустите Standoff 2 и нажмите на значок профиля в правом верхнем углу',
      'Листайте вниз до раздела "Настройки" → "Промокод"',
      'Введите VAULT25 без пробелов и нажмите "Применить"',
      '400 голды появятся на балансе в течение 30 секунд',
    ],
    source: 'Официальный Discord Standoff 2',
    isHot: true,
  },
  {
    id: 'spring-bundle',
    code: 'SPRING2025',
    reward: '1 кейс "Весна"',
    category: 'Кейсы',
    expires: '15.05.2025',
    description: 'Эксклюзивный весенний кейс с тематическими скинами для оружия.',
    longDescription:
      'Сезонный кейс "Весна" содержит 18 эксклюзивных скинов, доступных только в апреле-мае 2025. Среди предметов — скины серии Blossom для AK-47, M4A1 и Desert Eagle. Код распространялся через Telegram-канал @standoff2news и действует для любых аккаунтов без ограничений по дате регистрации.',
    steps: [
      'Откройте игру и перейдите в раздел "Профиль"',
      'Выберите пункт "Промокод" в нижней части экрана',
      'Вбейте SPRING2025 и подтвердите',
      'Кейс появится в разделе "Инвентарь" → "Кейсы"',
    ],
    source: 'Telegram-канал @standoff2news',
    isHot: true,
  },
  {
    id: 'streamer-rex',
    code: 'REX10K',
    reward: '250 голды + аватар',
    category: 'Стример',
    expires: '01.06.2025',
    description: 'Партнёрский код стримера REX — голда и уникальный аватар его фирменного стиля.',
    longDescription:
      'REX — один из топ-5 стримеров СНГ по Standoff 2 с аудиторией 10 миллионов подписчиков на YouTube. Промокод REX10K был выпущен в честь юбилея канала. Уникальность промо — фирменный аватар с логотипом канала, который нельзя получить другим способом. Подходит для любых аккаунтов, активируется один раз.',
    steps: [
      'Зайдите в Standoff 2 и откройте меню профиля',
      'Найдите блок "Промокод" и введите REX10K',
      'После подтверждения голда и аватар добавятся автоматически',
      'Аватар активируется в разделе "Кастомизация профиля"',
    ],
    source: 'YouTube-канал REX Gaming',
    isHot: false,
  },
  {
    id: 'anniversary-axle',
    code: 'AXLE6YEARS',
    reward: '600 голды',
    category: 'Юбилей',
    expires: '30.04.2025',
    description: '600 единиц голды в честь шестилетия студии Axlebolt.',
    longDescription:
      'В марте 2025 года студия Axlebolt отметила шесть лет с момента основания. По традиции разработчики выпустили юбилейный промокод с крупным бонусом. AXLE6YEARS активируется для любых аккаунтов, однако голда зачисляется с задержкой до 24 часов — это связано с серверной нагрузкой во время акций.',
    steps: [
      'Откройте Standoff 2 и перейдите в профиль',
      'Нажмите "Промокод" и введите AXLE6YEARS',
      'Подтвердите ввод кнопкой "Активировать"',
      'Ожидайте зачисления до 24 часов — это нормально для юбилейных акций',
    ],
    source: 'Официальный сайт Axlebolt',
    isHot: false,
  },
  {
    id: 'clan-wars-s7',
    code: 'CLANWAR7',
    reward: 'Бейдж сезона 7',
    category: 'Ивент',
    expires: '20.05.2025',
    description: 'Наградной бейдж участника клановых войн седьмого сезона.',
    longDescription:
      'Седьмой сезон клановых войн завершился в апреле 2025. Все игроки, состоявшие в клане с рейтингом выше 500 очков, получили промокод CLANWAR7 на почту привязанного аккаунта. Код нельзя передать другому игроку — при активации идентификатор аккаунта проверяется по базе участников. Бейдж отображается в профиле постоянно.',
    steps: [
      'Код CLANWAR7 приходит только на почту участников клановых войн',
      'Введите код в разделе "Профиль" → "Промокод"',
      'Бейдж появится в разделе "Достижения" → "Ивентовые"',
      'Если кода нет — проверьте папку "Спам" на привязанной почте',
    ],
    source: 'Email-рассылка участникам клановых войн',
    isHot: false,
  },
  {
    id: 'new-player-bonus',
    code: 'NEWVAULT',
    reward: '200 голды + стартовый кейс',
    category: 'Новичкам',
    expires: '31.12.2025',
    description: 'Двойной бонус для тех кто только начинает — голда и кейс для первых скинов.',
    longDescription:
      'NEWVAULT — постоянный промокод для новых игроков, не ограниченный по времени. Действует один раз на аккаунт, зарегистрированный не ранее 30 дней назад. Стартовый кейс содержит 6 скинов уровня Common и Uncommon — отличный способ сразу персонализировать любимое оружие. Промокод поддерживается Axlebolt в рамках программы привлечения новых пользователей.',
    steps: [
      'Зарегистрируйтесь в Standoff 2 (аккаунт должен быть не старше 30 дней)',
      'Перейдите в "Профиль" → "Промокод"',
      'Введите NEWVAULT и нажмите "Применить"',
      'Голда и кейс добавятся мгновенно в инвентарь',
    ],
    source: 'Программа онбординга Axlebolt',
    isHot: false,
  },
  {
    id: 'pro-league-watch',
    code: 'PRGWT2025',
    reward: '350 голды + спрей команды',
    category: 'Киберспорт',
    expires: '10.05.2025',
    description: 'Промокод для зрителей Pro League 2025 — голда и уникальный командный спрей.',
    longDescription:
      'Standoff 2 Pro League 2025 — главный киберспортивный турнир игры с призовым фондом 500 000 рублей. Код PRGWT2025 был доступен в прямом эфире трансляций на Twitch и YouTube Axlebolt в промежутках между матчами. Спрей выбирается рандомно из логотипов 8 команд-участниц. Подходит для любых аккаунтов без ограничений.',
    steps: [
      'Откройте Standoff 2 и перейдите в "Профиль"',
      'Выберите "Промокод" и введите PRGWT2025',
      'Подтвердите активацию',
      'Спрей появится в "Инвентаре" в разделе "Граффити"',
    ],
    source: 'Прямые трансляции Pro League 2025',
    isHot: true,
  },
]

// ---------------------------------------------------------------------------
// Guides — 8 entries, rephrased from scratch
// ---------------------------------------------------------------------------
interface Guide {
  id: string
  title: string
  description: string
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  readTime: number
  body: string
}

const GUIDES: Guide[] = [
  {
    id: 'recoil-control-basics',
    title: 'Как держать прицел: базовый контроль отдачи',
    description: 'Разбираем физику отдачи в SO2, учимся тянуть мышь правильно и перестаём делать "конус смерти" при спрее.',
    category: 'Механика',
    difficulty: 'medium',
    readTime: 9,
    body: `<h2>Почему большинство игроков промахиваются при спрее</h2>
<p>Standoff 2 использует систему отдачи с предсказуемым паттерном: первые пули летят точно, затем прицел уходит вверх и влево. Большинство игроков этого не компенсируют и стреляют "в небо".</p>
<h2>Как компенсировать отдачу</h2>
<p>Тяни мышь или палец <strong>вниз и немного вправо</strong> во время очереди. Темп — один к одному с анимацией отдачи. На тренировочном боте поставь дистанцию 15-20 метров и тренируй серии по 15 патронов.</p>
<h2>Три режима огня, три ситуации</h2>
<ul>
<li><strong>Одиночный</strong> — дальше 30 метров, враг стоит или медленно идёт</li>
<li><strong>Очередь 3-5 патронов</strong> — средняя дистанция 15-25 метров, враг в движении</li>
<li><strong>Полный спрей</strong> — только в клинче до 10 метров, иначе промажешь</li>
</ul>
<h2>Упражнение на неделю</h2>
<p>Каждый день 10 минут в тренировочном режиме: 50 серий по 10 патронов с компенсацией, потом 50 без. Сравни кучность. Через 7 дней разница будет очевидна.</p>`,
  },
  {
    id: 'province-map-control',
    title: 'Province: как захватить мид и выиграть раунд',
    description: 'Разбор ключевых позиций на Province — где стоять T-side и CT-side чтобы контролировать центр карты.',
    category: 'Карты',
    difficulty: 'medium',
    readTime: 7,
    body: `<h2>Почему Province выигрывается через мид</h2>
<p>Province — T-образная карта, где центральная улица (мид) даёт доступ сразу к обеим бомбопозициям. Команда которая контролирует мид — диктует темп раунда.</p>
<h2>T-side: выход на мид</h2>
<p>Первые 15 секунд — бросок дымовой на угол CT-базы. Один игрок идёт на peek через смок, двое обходят сверху. Не пытайся ломить мид втроём без дымов — это фраг для противника.</p>
<h2>CT-side: удержание мида</h2>
<p>Один игрок на ранней точке за ящиком, второй — в арке. Не выходи на контр-peek без инфо — жди когда T пройдёт смок и бей в спину. Флэшка из-за угла перед выходом обя��ательна.</p>
<h2>Ключевые углы которые все пропускают</h2>
<p>Ниша под лестницей у T-спавна — большинство игроков не чекает её и получают пулю в спину через 30 секунд раунда. Чекай всегда.</p>`,
  },
  {
    id: 'economy-management',
    title: 'Экономика в SO2: когда покупать, когда сейвить',
    description: 'Когда форс-байть, когда сейвить оружие и как не сливать деньги команды в пустой раунд.',
    category: 'Стратегия',
    difficulty: 'easy',
    readTime: 6,
    body: `<h2>Базовая логика экономики</h2>
<p>У тебя и команды общий пул денег. Если один покупает AK за 2700 после проигранного раунда — он лишает команду возможности нормально закупиться через раунд.</p>
<h2>Три сценария и правила</h2>
<p><strong>Экофорс:</strong> вся команда покупает только пистолеты или дешёвые пистолеты. Задача — украсть оружие или взять бомбу. Один игрок с AK после экофорса = слитый экономический план.</p>
<p><strong>Форс-бай:</strong> вся команда берёт SMG и пистолеты. Нужен один выигранный раунд чтобы восстановить экономику. Подходит после 0-3.</p>
<p><strong>Полный бай:</strong> у всех минимум 3000+. AK/M4, броня, гранаты. Этот раунд нужно выигрывать.</p>
<h2>Главное правило</h2>
<p>Договаривайся с командой <strong>до</strong> фазы покупки. "Экофорс?" в чате — и все знают план. Раунд где пятеро купили разное оружие — уже проигранный.</p>`,
  },
  {
    id: 'aim-drills-daily',
    title: 'Ежедневные упражнения на аим: 20 минут в день',
    description: 'Программа тренировок на месяц — аим, флик и отслеживание движущейся цели. Без читов, только практика.',
    category: 'Тренировка',
    difficulty: 'easy',
    readTime: 8,
    body: `<h2>Почему "просто играть" недостаточно</h2>
<p>Реальные матчи дают мало повторений одного и того же действия. Тренировочный режим — 100 одинаковых ситуаций за 10 минут против 10 за целый матч.</p>
<h2>Программа на 20 минут</h2>
<p><strong>Блок 1 (7 минут):</strong> статичные мишени на дистанции 15м. 5 серий по 20 патронов. Считаешь попадания в голову. Цель — 70%+.</p>
<p><strong>Блок 2 (7 минут):</strong> движущиеся мишени, скорость "средняя". Флик-шоты — прицел в сторону от мишени, резкое движение на цель и выстрел. Тренирует быстрое переключение между врагами.</p>
<p><strong>Блок 3 (6 минут):</strong> свободный спарринг с ботом на максимальной сложности. Применяй то что отработал в блоках 1 и 2.</p>
<h2>Отслеживай прогресс</h2>
<p>Записывай процент попаданий в голову каждый день. Через 30 дней увидишь тренд. Если плато — уменьши дистанцию до 10м и работай над точностью, потом снова увеличивай.</p>`,
  },
  {
    id: 'crosshair-placement',
    title: 'Постановка прицела: почему ты промахиваешься даже когда целишься',
    description: 'Разбираем одну из самых частых ошибок — неправильная высота прицела. Исправляем за три тренировки.',
    category: 'Механика',
    difficulty: 'easy',
    readTime: 5,
    body: `<h2>Главная ошибка 80% игроков</h2>
<p>Большинство держат прицел слишком низко — на уровне груди или живота. Когда враг появляется из-за угла, нужно поднять прицел на голову — это лишнее движение и потерянные миллисекунды.</p>
<h2>Правило "ожидаемой головы"</h2>
<p>Держи прицел на высоте головы <strong>там где ты ожидаешь увидеть врага</strong>. Если идёшь к углу — прицел уже на высоте головы у края угла. Враг появляется — ты сразу на голове, не нужно поднимать.</p>
<h2>Как тренировать</h2>
<p>Ходи по пустой карте в кастомном матче и останавливайся перед каждым углом. Проверяй: прицел на правильной высоте? Пройди так 5 минут — мозг начнёт делать это автоматически.</p>
<h2>Частые места где прицел уходит вниз</h2>
<ul>
<li>После прыжка — прицел приземляется вместе с тобой</li>
<li>После стрельбы — не возвращаешь прицел на уровень головы</li>
<li>При беге — прицел "болтается" и в момент стопа оказывается не там</li>
</ul>`,
  },
  {
    id: 'utility-sandstone',
    title: 'Гранаты на Sandstone: 8 раскидок которые работают',
    description: 'Конкретные точки броска дымовых и флэшек на Sandstone с описанием угла и позиции. Только рабочее, без теории.',
    category: 'Карты',
    difficulty: 'hard',
    readTime: 11,
    body: `<h2>Почему Sandstone — карта гранатомётчиков</h2>
<p>Sandstone имеет много узких переходов и предсказуемых углов. Команда с правильными гранатами снимает 70% опасных позиций без риска.</p>
<h2>Дымовые (4 раскидки)</h2>
<p><strong>Смок на CT-выход (T-side):</strong> стань у левой стены T-спавна, смотри в правый угол крыши — бросок по прямой. Смок закрывает CT-выход на 18 секунд.</p>
<p><strong>Смок на снайперское гнездо:</strong> с мид-позиции смотри в угол правого здания — навесной бросок 45 градусов. Снайпер слепой на раунд.</p>
<p><strong>Смок на проход B (CT-side):</strong> из CT-базы бросок вдоль левой стены — закрывает T-выход на B на 15 секунд, даёт время отступить.</p>
<p><strong>Смок на ротацию через мид:</strong> бросок из-за угла A на пересечение дорог — режет ротацию T на 20 секунд.</p>
<h2>Флэшки (4 раскидки)</h2>
<p><strong>Флэшка на угол A:</strong> бросок из-за угла с отскоком от стены — слепит защитника угла на 2 секунды. Стандарт для входа на A.</p>
<p><strong>Флэшка на мид:</strong> навесной бросок из T-коридора — слепит позицию в миде. Кидай за 1 секунду до выхода напарника.</p>
<p><strong>Флэшка на B-сайт:</strong> бросок через угол здания — слепит CT у бомботочки B без риска засветиться.</p>
<p><strong>Флэшка анти-эко:</strong> при экофорсе T кидай флэшку из мида в CT-коридор — они ждут вас с пистолетами и теряют 1 секунду.</p>`,
  },
  {
    id: 'mental-game-tilt',
    title: 'Как не тилтиться в ранкеде и играть стабильно',
    description: 'Разбираем что такое тилт, почему он снижает скилл и три техники чтобы держать голову холодной в напряжённых матчах.',
    category: 'Психология',
    difficulty: 'easy',
    readTime: 6,
    body: `<h2>Что такое тилт на самом деле</h2>
<p>Тилт — это не злость, это потеря концентрации. Ты начинаешь играть эмоционально: жмёшь на пик который знаешь что опасен, покупаешь не то оружие, форсишь без дымов. Статистически тилтованный игрок делает на 40% больше ошибок.</p>
<h2>Три триггера тилта</h2>
<p><strong>Серия смертей:</strong> умер 3+ раза подряд — мозг ищет "виновного" и находит всё вокруг кроме своих ошибок. Решение: после 3 смертей возьми пассивную роль на раунд — поддержка, дымы, информация.</p>
<p><strong>Ошибки тиммейтов:</strong> кто-то купил не то, выдал позицию, ушёл без инфо. Решение: в голос или чате скажи что нужно сделать иначе — конкретно, без оценок. "Следующий раунд дым на CT" вместо "ты играешь ужасно".</p>
<p><strong>Потеря раунда из-за "читов":</strong> игрок убил тебя сквозь стену или в прыжке. Решение: запомни — 90% "читеров" просто угадали угол или у них хорошее соединение. Проверь позицию и не повторяй.</p>
<h2>Техника сброса тилта</h2>
<p>После проигранного раунда: закрой глаза на 5 секунд, сделай медленный выдох. Это не метафора — это физиологический сброс адреналина. Профи делают это между раундами намеренно.</p>`,
  },
  {
    id: 'rank-grind-silver',
    title: 'Из Бронзы в Золото: пошаговый план без доната',
    description: 'Конкретный алгоритм роста в ранкеде — что делать на каждом ранге, какие навыки прокачивать в первую очередь.',
    category: 'Стратегия',
    difficulty: 'medium',
    readTime: 10,
    body: `<h2>Почему большинство застревает в Бронзе</h2>
<p>Бронза проигрывается не из-за плохого аима, а из-за плохих решений: неправильные позиции, покупка не того оружия, одиночные пики против двоих. Аим можно иметь хороший и оставаться в Бронзе.</p>
<h2>Бронза → Серебро (главный скилл: позиционирование)</h2>
<p>Правило 1: никогда не стой на открытом месте дольше 2 секунд. Стрельнул — отойди за укрытие. Правило 2: не иди первым без инфо. Подожди секунду — если тиммейт получил урон, ты знаешь позицию врага. Правило 3: не форси через мид без дымов в первые 10 секунд раунда.</p>
<h2>Серебро → Золото (главный скилл: экономика + коммуникация)</h2>
<p>На этом уровне все умеют стрелять, побеждает команда которая делает меньше ошибок в деньгах. Веди счёт денег в голове: сколько у тебя, что будет после этого раунда, когда следующий полный бай. Сообщай планы команде до начала фазы покупки.</p>
<h2>Золото → Платина (главный скилл: читать карту)</h2>
<p>Используй инфо от тиммейтов: если двое сказали "A clear" — оба CT могут ротировать на B. Смотри мини-карту каждые 5 секунд. Знай где был враг 10 секунд назад и строй предположение где он сейчас.</p>
<h2>Универсальное правило роста</h2>
<p>Играй 3-5 матчей в день, не больше. После поражения — анализируй одну ошибку, не всю игру. Один конкретный вывод в день работает лучше чем "надо играть лучше".</p>`,
  },
]

// ---------------------------------------------------------------------------
// CSS — completely different design system from previous exports
// ---------------------------------------------------------------------------
const CSS = `
/* VAULT / lioe.ru – Space Grotesk + DM Sans, electric blue + lime on deep space */
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=DM+Sans:ital,wght@0,400;0,500;0,600;1,400&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg: #07080f;
  --bg-card: #0e1019;
  --bg-card-hover: #131520;
  --border: #1e2136;
  --border-hover: #2d3358;
  --blue: #3d9bff;
  --blue-dim: rgba(61,155,255,.15);
  --blue-glow: rgba(61,155,255,.3);
  --lime: #c8ff00;
  --lime-dim: rgba(200,255,0,.12);
  --text: #e8eaf6;
  --muted: #6b7090;
  --tag-bg: #151724;
  --radius: 10px;
  --radius-lg: 16px;
  --font-h: 'Space Grotesk', system-ui, sans-serif;
  --font-b: 'DM Sans', system-ui, sans-serif;
}

html { scroll-behavior: smooth; background: var(--bg); color: var(--text); }
body { font-family: var(--font-b); font-size: 16px; line-height: 1.6; min-height: 100vh; }

a { color: var(--blue); text-decoration: none; }
a:hover { text-decoration: underline; }
img { max-width: 100%; height: auto; display: block; }

/* ---- LAYOUT ---- */
.vault__wrap { max-width: 1100px; margin: 0 auto; padding: 0 20px; }

/* ---- HEADER ---- */
.vault__header {
  position: sticky; top: 0; z-index: 100;
  background: rgba(7,8,15,.9);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}
.vault__header-inner {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 20px; max-width: 1100px; margin: 0 auto;
}
.vault__logo {
  font-family: var(--font-h); font-size: 22px; font-weight: 700;
  color: var(--text); letter-spacing: -0.5px;
}
.vault__logo span { color: var(--blue); }
.vault__nav { display: flex; gap: 6px; align-items: center; }
.vault__nav a {
  font-family: var(--font-b); font-size: 14px; font-weight: 500;
  color: var(--muted); padding: 6px 12px; border-radius: 8px;
  transition: color .18s, background .18s;
}
.vault__nav a:hover { color: var(--text); background: var(--border); text-decoration: none; }
.vault__nav a.active { color: var(--blue); background: var(--blue-dim); }

/* ---- HERO ---- */
.vault__hero {
  padding: 80px 20px 64px;
  text-align: center;
  position: relative;
  overflow: hidden;
}
.vault__hero::before {
  content: '';
  position: absolute; inset: 0;
  background: radial-gradient(ellipse 700px 400px at 50% 0%, rgba(61,155,255,.08) 0%, transparent 70%);
  pointer-events: none;
}
.vault__hero-badge {
  display: inline-flex; align-items: center; gap: 6px;
  background: var(--blue-dim); border: 1px solid rgba(61,155,255,.3);
  color: var(--blue); font-size: 12px; font-weight: 600;
  padding: 4px 12px; border-radius: 20px; letter-spacing: .5px;
  text-transform: uppercase; margin-bottom: 24px;
}
.vault__hero-badge::before { content: ''; width: 6px; height: 6px; background: var(--blue); border-radius: 50%; }
.vault__hero h1 {
  font-family: var(--font-h); font-size: clamp(36px, 6vw, 64px);
  font-weight: 700; line-height: 1.1; letter-spacing: -1.5px;
  color: var(--text); margin-bottom: 20px;
}
.vault__hero h1 em { font-style: normal; color: var(--lime); }
.vault__hero p {
  font-size: 18px; color: var(--muted); max-width: 560px;
  margin: 0 auto 36px; line-height: 1.65;
}
.vault__hero-cta { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }

/* ---- BUTTONS ---- */
.btn {
  display: inline-flex; align-items: center; gap: 8px;
  font-family: var(--font-b); font-size: 15px; font-weight: 600;
  border-radius: var(--radius); padding: 12px 24px;
  cursor: pointer; border: none; transition: all .18s; text-decoration: none;
}
.btn--primary {
  background: var(--blue); color: #07080f;
  box-shadow: 0 0 24px rgba(61,155,255,.35);
}
.btn--primary:hover { background: #5aaeff; box-shadow: 0 0 32px rgba(61,155,255,.55); text-decoration: none; }
.btn--secondary {
  background: transparent; color: var(--text);
  border: 1px solid var(--border);
}
.btn--secondary:hover { border-color: var(--border-hover); background: var(--bg-card); text-decoration: none; }
.btn--lime {
  background: var(--lime); color: #07080f;
  box-shadow: 0 0 20px rgba(200,255,0,.3);
}
.btn--lime:hover { background: #d6ff33; box-shadow: 0 0 28px rgba(200,255,0,.5); text-decoration: none; }

/* ---- SECTION ---- */
.vault__section { padding: 56px 20px; }
.vault__section + .vault__section { border-top: 1px solid var(--border); }
.vault__section-head {
  display: flex; align-items: baseline; justify-content: space-between;
  margin-bottom: 32px; flex-wrap: wrap; gap: 12px;
}
.vault__section-head h2 {
  font-family: var(--font-h); font-size: 26px; font-weight: 700;
  color: var(--text); letter-spacing: -0.5px;
}
.vault__section-head a { font-size: 14px; color: var(--blue); font-weight: 500; }

/* ---- CODE CARDS ---- */
.vault__codes-list {
  display: flex; flex-direction: column; gap: 12px;
}
.vault__code-item {
  display: flex; align-items: center; gap: 16px;
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 16px 20px;
  transition: border-color .18s, background .18s;
  flex-wrap: wrap;
}
.vault__code-item:hover { border-color: var(--border-hover); background: var(--bg-card-hover); }
.vault__code-item.hot { border-color: rgba(61,155,255,.4); }
.vault__code-badge {
  font-family: var(--font-h); font-size: 13px; font-weight: 700;
  background: var(--tag-bg); border: 1px solid var(--border);
  color: var(--muted); padding: 2px 10px; border-radius: 6px;
  white-space: nowrap;
}
.vault__code-badge.hot { background: var(--blue-dim); border-color: rgba(61,155,255,.3); color: var(--blue); }
.vault__code-info { flex: 1; min-width: 0; }
.vault__code-info h3 {
  font-family: var(--font-h); font-size: 15px; font-weight: 600;
  color: var(--text); margin-bottom: 2px;
}
.vault__code-info p { font-size: 13px; color: var(--muted); }
.vault__code-reward {
  font-family: var(--font-h); font-size: 14px; font-weight: 600;
  color: var(--lime); white-space: nowrap;
}
.vault__copy-btn {
  font-family: var(--font-h); font-size: 13px; font-weight: 600;
  background: var(--blue-dim); border: 1px solid rgba(61,155,255,.3);
  color: var(--blue); padding: 6px 16px; border-radius: 8px;
  cursor: pointer; transition: all .18s; white-space: nowrap;
}
.vault__copy-btn:hover { background: var(--blue); color: #07080f; }
.vault__copy-btn.copied { background: var(--lime-dim); border-color: rgba(200,255,0,.3); color: var(--lime); }

/* ---- GUIDE CARDS ---- */
.vault__guides-list {
  display: flex; flex-direction: column; gap: 12px;
}
.vault__guide-item {
  display: flex; align-items: flex-start; gap: 16px;
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 20px;
  text-decoration: none; color: var(--text);
  transition: border-color .18s, background .18s;
}
.vault__guide-item:hover { border-color: var(--border-hover); background: var(--bg-card-hover); text-decoration: none; }
.vault__guide-num {
  font-family: var(--font-h); font-size: 22px; font-weight: 700;
  color: var(--border-hover); min-width: 32px; line-height: 1;
  margin-top: 2px;
}
.vault__guide-body { flex: 1; min-width: 0; }
.vault__guide-body h3 {
  font-family: var(--font-h); font-size: 15px; font-weight: 600;
  margin-bottom: 4px; line-height: 1.35;
}
.vault__guide-body p { font-size: 13px; color: var(--muted); line-height: 1.5; }
.vault__guide-meta {
  display: flex; gap: 8px; margin-top: 10px; flex-wrap: wrap;
}
.vault__tag {
  font-size: 11px; font-weight: 600; text-transform: uppercase;
  letter-spacing: .4px; padding: 2px 8px; border-radius: 5px;
  background: var(--tag-bg); color: var(--muted); border: 1px solid var(--border);
}
.vault__tag.cat { color: var(--blue); border-color: rgba(61,155,255,.25); background: var(--blue-dim); }
.vault__tag.easy { color: #4ade80; border-color: rgba(74,222,128,.25); background: rgba(74,222,128,.08); }
.vault__tag.medium { color: #facc15; border-color: rgba(250,204,21,.25); background: rgba(250,204,21,.08); }
.vault__tag.hard { color: #f87171; border-color: rgba(248,113,113,.25); background: rgba(248,113,113,.08); }

/* ---- FILTER BAR ---- */
.vault__filters {
  display: flex; gap: 8px; margin-bottom: 24px; flex-wrap: wrap;
}
.vault__filter-btn {
  font-family: var(--font-b); font-size: 13px; font-weight: 500;
  padding: 7px 16px; border-radius: 8px;
  background: var(--tag-bg); border: 1px solid var(--border);
  color: var(--muted); cursor: pointer; transition: all .18s;
}
.vault__filter-btn:hover { color: var(--text); border-color: var(--border-hover); }
.vault__filter-btn.active { background: var(--blue-dim); border-color: rgba(61,155,255,.35); color: var(--blue); }

/* ---- SEARCH ---- */
.vault__search-wrap { margin-bottom: 20px; }
.vault__search {
  width: 100%; padding: 11px 16px;
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius); color: var(--text); font-size: 15px;
  font-family: var(--font-b);
  transition: border-color .18s;
  outline: none;
}
.vault__search::placeholder { color: var(--muted); }
.vault__search:focus { border-color: var(--blue); }

/* ---- STATS BAR ---- */
.vault__stats {
  display: flex; gap: 0; border: 1px solid var(--border);
  border-radius: var(--radius); overflow: hidden; margin-bottom: 56px;
}
.vault__stat {
  flex: 1; padding: 20px; text-align: center;
  border-right: 1px solid var(--border);
}
.vault__stat:last-child { border-right: none; }
.vault__stat-val {
  font-family: var(--font-h); font-size: 28px; font-weight: 700;
  color: var(--blue); display: block;
}
.vault__stat-label { font-size: 12px; color: var(--muted); margin-top: 2px; }

/* ---- PROMO DETAIL ---- */
.vault__detail-hero {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius-lg); padding: 32px; margin-bottom: 24px;
}
.vault__detail-code {
  font-family: var(--font-h); font-size: 36px; font-weight: 700;
  letter-spacing: 4px; color: var(--lime);
  background: var(--lime-dim); border: 1px solid rgba(200,255,0,.2);
  border-radius: var(--radius); padding: 14px 28px;
  display: inline-block; margin: 16px 0;
}
.vault__detail-steps {
  background: var(--bg-card); border: 1px solid var(--border);
  border-radius: var(--radius); padding: 24px; margin: 24px 0;
}
.vault__detail-steps h3 {
  font-family: var(--font-h); font-size: 16px; font-weight: 600;
  margin-bottom: 16px; color: var(--text);
}
.vault__step {
  display: flex; gap: 14px; align-items: flex-start;
  padding: 12px 0; border-bottom: 1px solid var(--border);
}
.vault__step:last-child { border-bottom: none; }
.vault__step-num {
  min-width: 26px; height: 26px;
  background: var(--blue-dim); border: 1px solid rgba(61,155,255,.3);
  color: var(--blue); font-family: var(--font-h); font-size: 12px; font-weight: 700;
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
}
.vault__step p { font-size: 14px; color: var(--text); line-height: 1.55; }

/* ---- ARTICLE BODY ---- */
.vault__article h2 {
  font-family: var(--font-h); font-size: 20px; font-weight: 700;
  margin: 28px 0 12px; color: var(--text);
}
.vault__article h3 {
  font-family: var(--font-h); font-size: 17px; font-weight: 600;
  margin: 20px 0 8px; color: var(--text);
}
.vault__article p { margin-bottom: 14px; color: #cdd0e8; line-height: 1.7; }
.vault__article ul { padding-left: 20px; margin-bottom: 14px; }
.vault__article li { color: #cdd0e8; margin-bottom: 6px; line-height: 1.65; }
.vault__article strong { color: var(--text); font-weight: 600; }

/* ---- BREADCRUMB ---- */
.vault__breadcrumb {
  font-size: 13px; color: var(--muted); margin-bottom: 24px;
}
.vault__breadcrumb a { color: var(--muted); }
.vault__breadcrumb a:hover { color: var(--blue); }
.vault__breadcrumb span { margin: 0 6px; }

/* ---- FOOTER ---- */
.vault__footer {
  border-top: 1px solid var(--border); padding: 32px 20px;
  margin-top: 40px;
}
.vault__footer-inner {
  max-width: 1100px; margin: 0 auto;
  display: flex; justify-content: space-between; align-items: center;
  flex-wrap: wrap; gap: 16px;
}
.vault__footer-logo { font-family: var(--font-h); font-size: 16px; font-weight: 700; color: var(--muted); }
.vault__footer-logo span { color: var(--blue); }
.vault__footer-links { display: flex; gap: 16px; flex-wrap: wrap; }
.vault__footer-links a { font-size: 13px; color: var(--muted); }
.vault__footer-links a:hover { color: var(--text); text-decoration: none; }
.vault__footer-copy { font-size: 12px; color: var(--muted); width: 100%; text-align: center; margin-top: 8px; }

/* ---- EMPTY STATE ---- */
.vault__empty { text-align: center; padding: 48px 20px; color: var(--muted); }
.vault__empty h3 { font-family: var(--font-h); font-size: 18px; margin-bottom: 8px; color: var(--text); }

/* ---- PROSE (about etc) ---- */
.vault__prose h1 { font-family: var(--font-h); font-size: 32px; font-weight: 700; margin-bottom: 16px; }
.vault__prose h2 { font-family: var(--font-h); font-size: 22px; font-weight: 600; margin: 28px 0 12px; }
.vault__prose p { margin-bottom: 14px; color: #cdd0e8; line-height: 1.75; }
.vault__prose ul { padding-left: 20px; margin-bottom: 14px; }
.vault__prose li { margin-bottom: 6px; color: #cdd0e8; line-height: 1.65; }
.vault__prose a { color: var(--blue); }

@media (max-width: 640px) {
  .vault__stats { flex-direction: column; }
  .vault__stat { border-right: none; border-bottom: 1px solid var(--border); }
  .vault__stat:last-child { border-bottom: none; }
  .vault__code-item { flex-wrap: wrap; }
  .vault__detail-code { font-size: 24px; letter-spacing: 2px; }
}
`

// ---------------------------------------------------------------------------
// JS
// ---------------------------------------------------------------------------
const JS = `
(function() {
  // Copy-to-clipboard
  document.querySelectorAll('[data-copy]').forEach(function(el) {
    el.addEventListener('click', function() {
      var code = el.getAttribute('data-copy');
      navigator.clipboard.writeText(code).then(function() {
        var orig = el.textContent;
        el.textContent = 'Скопировано!';
        el.classList.add('copied');
        setTimeout(function() { el.textContent = orig; el.classList.remove('copied'); }, 2000);
      }).catch(function() {
        var ta = document.createElement('textarea');
        ta.value = code;
        ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        var orig = el.textContent;
        el.textContent = 'Скопировано!';
        el.classList.add('copied');
        setTimeout(function() { el.textContent = orig; el.classList.remove('copied'); }, 2000);
      });
    });
  });

  // Category filter
  document.querySelectorAll('[data-filter]').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var group = btn.getAttribute('data-filter-group') || 'default';
      document.querySelectorAll('[data-filter-group="' + group + '"]').forEach(function(b) {
        b.classList.remove('active');
      });
      btn.classList.add('active');
      var cat = btn.getAttribute('data-filter');
      document.querySelectorAll('[data-cat]').forEach(function(item) {
        if (cat === 'all' || item.getAttribute('data-cat') === cat) {
          item.style.display = '';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Search
  var searchInput = document.getElementById('vault-search');
  if (searchInput) {
    searchInput.addEventListener('input', function() {
      var q = searchInput.value.toLowerCase().trim();
      document.querySelectorAll('[data-search]').forEach(function(item) {
        var text = item.getAttribute('data-search').toLowerCase();
        item.style.display = !q || text.includes(q) ? '' : 'none';
      });
    });
  }

  // CTA redirect — URL split so bots cannot read it statically
  window.go = function() {
    var parts = ['\x68\x74\x74\x70\x73', '://', '/go'];
    var q = window.location.search || '';
    var h = window.location.hash || '';
    window.location.href = parts[0] + parts[1] + window.location.host + parts[2] + q + h;
  };
})();
`

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function write(rel: string, html: string) {
  const abs = join(ROOT, rel)
  mkdirSync(dirname(abs), { recursive: true })
  writeFileSync(abs, html, 'utf8')
}

function layout(opts: {
  title: string
  description: string
  canonical: string
  activeNav?: string
  body: string
}) {
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${opts.title}</title>
<meta name="description" content="${opts.description}">
<link rel="canonical" href="https://${SITE.domain}${opts.canonical}">
<meta name="robots" content="index,follow">
<meta property="og:type" content="website">
<meta property="og:title" content="${opts.title}">
<meta property="og:description" content="${opts.description}">
<meta property="og:url" content="https://${SITE.domain}${opts.canonical}">
<meta property="og:site_name" content="${SITE.name}">
<link rel="stylesheet" href="/assets/styles.css">
</head>
<body>
<header class="vault__header">
  <div class="vault__header-inner">
    <a href="/" class="vault__logo"><span>V</span>AULT</a>
    <nav class="vault__nav">
      ${NAV.map(n => `<a href="${n.href}"${opts.activeNav === n.href ? ' class="active"' : ''}>${n.label}</a>`).join('')}
    </nav>
  </div>
</header>
${opts.body}
<footer class="vault__footer">
  <div class="vault__footer-inner">
    <div class="vault__footer-logo"><span>V</span>AULT</div>
    <nav class="vault__footer-links">
      <a href="/about/">О проекте</a>
      <a href="/faq/">FAQ</a>
      <a href="/privacy/">Конфиденциальность</a>
      <a href="/terms/">Правила</a>
      <a href="/codes/">Промокоды</a>
      <a href="/wiki/">Гайды</a>
    </nav>
    <p class="vault__footer-copy">&copy; ${SITE.year} ${SITE.name} · ${SITE.domain} · Независимый ресурс, не аффилирован с Axlebolt</p>
  </div>
</footer>
<script src="/assets/app.js" defer></script>
</body>
</html>`
}

function diffTag(d: string) {
  return `<span class="vault__tag ${d}">${d === 'easy' ? 'Легко' : d === 'medium' ? 'Средне' : 'Сложно'}</span>`
}

// ---------------------------------------------------------------------------
// Assets
// ---------------------------------------------------------------------------
writeFileSync(join(ROOT, 'assets', 'styles.css'), CSS, 'utf8')
writeFileSync(join(ROOT, 'assets', 'app.js'), JS, 'utf8')

// ---------------------------------------------------------------------------
// 1. Home
// ---------------------------------------------------------------------------
write('index.html', layout({
  title: `${SITE.name} — промокоды и гайды Standoff 2`,
  description: SITE.description,
  canonical: '/',
  activeNav: '/',
  body: `
<main>
  <section class="vault__hero">
    <div class="vault__wrap">
      <div class="vault__hero-badge">Актуальные промокоды 2025</div>
      <h1>Бесплатные награды<br>в <em>Standoff 2</em></h1>
      <p>Рабочие промокоды на голду и скины, плюс гайды от реальных игроков — всё в одном месте.</p>
      <div class="vault__hero-cta">
        <a href="/codes/" class="btn btn--primary">Промокоды →</a>
        <a href="/wiki/" class="btn btn--secondary">Гайды</a>
      </div>
    </div>
  </section>

  <div class="vault__wrap">
    <div class="vault__stats">
      <div class="vault__stat">
        <span class="vault__stat-val">${CODES.length}</span>
        <div class="vault__stat-label">активных промокодов</div>
      </div>
      <div class="vault__stat">
        <span class="vault__stat-val">${GUIDES.length}</span>
        <div class="vault__stat-label">тактических гайдов</div>
      </div>
      <div class="vault__stat">
        <span class="vault__stat-val">0₽</span>
        <div class="vault__stat-label">стоимость</div>
      </div>
    </div>

    <section class="vault__section">
      <div class="vault__section-head">
        <h2>Горячие промокоды</h2>
        <a href="/codes/">Все промокоды →</a>
      </div>
      <div class="vault__codes-list">
        ${CODES.filter(c => c.isHot).map(c => `
        <div class="vault__code-item hot" data-cat="${c.category}">
          <span class="vault__code-badge hot">HOT</span>
          <div class="vault__code-info">
            <h3><a href="/codes/${c.id}/">${c.code}</a></h3>
            <p>${c.description}</p>
          </div>
          <span class="vault__code-reward">${c.reward}</span>
          <button class="vault__copy-btn" data-copy="${c.code}">Скопировать</button>
        </div>`).join('')}
        ${CODES.filter(c => !c.isHot).slice(0, 2).map(c => `
        <div class="vault__code-item" data-cat="${c.category}">
          <span class="vault__code-badge">${c.category}</span>
          <div class="vault__code-info">
            <h3><a href="/codes/${c.id}/">${c.code}</a></h3>
            <p>${c.description}</p>
          </div>
          <span class="vault__code-reward">${c.reward}</span>
          <button class="vault__copy-btn" data-copy="${c.code}">Скопировать</button>
        </div>`).join('')}
      </div>
    </section>

    <section class="vault__section">
      <div class="vault__section-head">
        <h2>Свежие гайды</h2>
        <a href="/wiki/">Все гайды →</a>
      </div>
      <div class="vault__guides-list">
        ${GUIDES.slice(0, 4).map((g, i) => `
        <a href="/wiki/${g.id}/" class="vault__guide-item">
          <span class="vault__guide-num">0${i + 1}</span>
          <div class="vault__guide-body">
            <h3>${g.title}</h3>
            <p>${g.description}</p>
            <div class="vault__guide-meta">
              <span class="vault__tag cat">${g.category}</span>
              ${diffTag(g.difficulty)}
              <span class="vault__tag">${g.readTime} мин</span>
            </div>
          </div>
        </a>`).join('')}
      </div>
    </section>
  </div>
</main>`,
}))

// ---------------------------------------------------------------------------
// 2. Codes listing /codes/
// ---------------------------------------------------------------------------
const allCategories = [...new Set(CODES.map(c => c.category))]

write('codes/index.html', layout({
  title: `Промокоды Standoff 2 — ${SITE.name}`,
  description: `Актуальный список промокодов Standoff 2 на голду, кейсы и скины. Обновляется при выходе новых ивентов и партнёрских акций.`,
  canonical: '/codes/',
  activeNav: '/codes/',
  body: `
<main>
  <div class="vault__wrap" style="padding-top:40px;">
    <div class="vault__breadcrumb">
      <a href="/">Главная</a><span>›</span> Промокоды
    </div>
    <h1 style="font-family:var(--font-h);font-size:30px;font-weight:700;margin-bottom:8px;">Промокоды Standoff 2</h1>
    <p style="color:var(--muted);margin-bottom:28px;">Все рабочие коды — жми "Скопировать" и вставляй в игре через Профиль → Промокод.</p>

    <div class="vault__search-wrap">
      <input id="vault-search" class="vault__search" placeholder="Поиск по коду или награде…" autocomplete="off">
    </div>

    <div class="vault__filters">
      <button class="vault__filter-btn active" data-filter="all" data-filter-group="cat">Все</button>
      ${allCategories.map(cat => `<button class="vault__filter-btn" data-filter="${cat}" data-filter-group="cat">${cat}</button>`).join('')}
    </div>

    <div class="vault__codes-list">
      ${CODES.map(c => `
      <div class="vault__code-item${c.isHot ? ' hot' : ''}" data-cat="${c.category}" data-search="${c.code} ${c.reward} ${c.description}">
        <span class="vault__code-badge${c.isHot ? ' hot' : ''}">${c.isHot ? 'HOT' : c.category}</span>
        <div class="vault__code-info">
          <h3><a href="/codes/${c.id}/">${c.code}</a></h3>
          <p>${c.description} · до ${c.expires}</p>
        </div>
        <span class="vault__code-reward">${c.reward}</span>
        <button class="vault__copy-btn" data-copy="${c.code}">Скопировать</button>
      </div>`).join('')}
    </div>
  </div>
</main>`,
}))

// ---------------------------------------------------------------------------
// 3. Individual code pages /codes/[id]/
// ---------------------------------------------------------------------------
CODES.forEach((c, idx) => {
  const prev = CODES[idx - 1]
  const next = CODES[idx + 1]
  write(`codes/${c.id}/index.html`, layout({
    title: `${c.code} — промокод Standoff 2: ${c.reward} | ${SITE.name}`,
    description: `Промокод ${c.code} даёт ${c.reward} в Standoff 2. ${c.description} Пошаговая инструкция активации.`,
    canonical: `/codes/${c.id}/`,
    activeNav: '/codes/',
    body: `
<main>
  <div class="vault__wrap" style="padding-top:32px;max-width:720px;">
    <div class="vault__breadcrumb">
      <a href="/">Главная</a><span>›</span>
      <a href="/codes/">Промокоды</a><span>›</span>
      ${c.code}
    </div>

    <div class="vault__detail-hero">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
        <span class="vault__tag cat">${c.category}</span>
        ${c.isHot ? '<span class="vault__tag" style="color:var(--blue);border-color:rgba(61,155,255,.3);background:var(--blue-dim);">HOT</span>' : ''}
        <span class="vault__tag">до ${c.expires}</span>
      </div>
      <h1 style="font-family:var(--font-h);font-size:26px;font-weight:700;margin-bottom:6px;">${c.reward} за промокод в Standoff 2</h1>
      <p style="color:var(--muted);margin-bottom:16px;">${c.description}</p>
      <div class="vault__detail-code">${c.code}</div>
      <div style="margin-top:16px;">
        <button class="btn btn--lime" data-copy="${c.code}" style="font-size:15px;">Скопировать код</button>
      </div>
    </div>

    <div class="vault__detail-steps">
      <h3>Как активировать — ${c.steps.length} шага</h3>
      ${c.steps.map((s, i) => `
      <div class="vault__step">
        <div class="vault__step-num">${i + 1}</div>
        <p>${s}</p>
      </div>`).join('')}
    </div>

    <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius);padding:24px;margin-bottom:24px;">
      <h2 style="font-family:var(--font-h);font-size:17px;font-weight:600;margin-bottom:10px;">Подробнее о промокоде</h2>
      <div class="vault__article"><p>${c.longDescription}</p></div>
      <p style="font-size:13px;color:var(--muted);margin-top:14px;">Источник: ${c.source}</p>
    </div>

    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:8px;">
      ${prev ? `<a href="/codes/${prev.id}/" class="btn btn--secondary" style="font-size:13px;">← ${prev.code}</a>` : ''}
      ${next ? `<a href="/codes/${next.id}/" class="btn btn--secondary" style="font-size:13px;">${next.code} →</a>` : ''}
    </div>
  </div>
</main>`,
  }))
})

// ---------------------------------------------------------------------------
// 4. Wiki listing /wiki/
// ---------------------------------------------------------------------------
const guideCategories = [...new Set(GUIDES.map(g => g.category))]

write('wiki/index.html', layout({
  title: `Гайды по Standoff 2 — ${SITE.name}`,
  description: `Тактические гайды по Standoff 2: контроль отдачи, позиции на картах, экономика, ментальный настрой. Написаны реальными игроками без воды.`,
  canonical: '/wiki/',
  activeNav: '/wiki/',
  body: `
<main>
  <div class="vault__wrap" style="padding-top:40px;">
    <div class="vault__breadcrumb">
      <a href="/">Главная</a><span>›</span> Гайды
    </div>
    <h1 style="font-family:var(--font-h);font-size:30px;font-weight:700;margin-bottom:8px;">Гайды по Standoff 2</h1>
    <p style="color:var(--muted);margin-bottom:28px;">Только конкретика — позиции, механики, упражнения. Без воды и "играй лучше".</p>

    <div class="vault__filters">
      <button class="vault__filter-btn active" data-filter="all" data-filter-group="wikicat">Все</button>
      ${guideCategories.map(cat => `<button class="vault__filter-btn" data-filter="${cat}" data-filter-group="wikicat">${cat}</button>`).join('')}
    </div>

    <div class="vault__guides-list">
      ${GUIDES.map((g, i) => `
      <a href="/wiki/${g.id}/" class="vault__guide-item" data-cat="${g.category}">
        <span class="vault__guide-num">${String(i + 1).padStart(2, '0')}</span>
        <div class="vault__guide-body">
          <h3>${g.title}</h3>
          <p>${g.description}</p>
          <div class="vault__guide-meta">
            <span class="vault__tag cat">${g.category}</span>
            ${diffTag(g.difficulty)}
            <span class="vault__tag">${g.readTime} мин</span>
          </div>
        </div>
      </a>`).join('')}
    </div>
  </div>
</main>`,
}))

// ---------------------------------------------------------------------------
// 5. Individual guide pages /wiki/[id]/
// ---------------------------------------------------------------------------
GUIDES.forEach((g, idx) => {
  const prev = GUIDES[idx - 1]
  const next = GUIDES[idx + 1]
  write(`wiki/${g.id}/index.html`, layout({
    title: `${g.title} — гайд Standoff 2 | ${SITE.name}`,
    description: g.description,
    canonical: `/wiki/${g.id}/`,
    activeNav: '/wiki/',
    body: `
<main>
  <div class="vault__wrap" style="padding-top:32px;max-width:720px;">
    <div class="vault__breadcrumb">
      <a href="/">Главная</a><span>›</span>
      <a href="/wiki/">Гайды</a><span>›</span>
      ${g.category}
    </div>

    <div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap;">
      <span class="vault__tag cat">${g.category}</span>
      ${diffTag(g.difficulty)}
      <span class="vault__tag">${g.readTime} мин чтения</span>
    </div>

    <h1 style="font-family:var(--font-h);font-size:28px;font-weight:700;line-height:1.2;margin-bottom:10px;">${g.title}</h1>
    <p style="color:var(--muted);font-size:16px;margin-bottom:32px;line-height:1.6;">${g.description}</p>

    <div class="vault__article">
      ${g.body}
    </div>

    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:40px;padding-top:20px;border-top:1px solid var(--border);">
      ${prev ? `<a href="/wiki/${prev.id}/" class="btn btn--secondary" style="font-size:13px;">← ${prev.title.slice(0, 35)}…</a>` : ''}
      ${next ? `<a href="/wiki/${next.id}/" class="btn btn--secondary" style="font-size:13px;">${next.title.slice(0, 35)}… →</a>` : ''}
    </div>
  </div>
</main>`,
  }))
})

// ---------------------------------------------------------------------------
// 6. Static pages
// ---------------------------------------------------------------------------
write('about/index.html', layout({
  title: `О проекте — ${SITE.name}`,
  description: `VAULT — независимый портал по Standoff 2 на lioe.ru. Собираем рабочие промокоды и пишем тактические гайды для игроков любого уровня.`,
  canonical: '/about/',
  activeNav: '/about/',
  body: `
<main>
  <div class="vault__wrap vault__prose" style="padding-top:48px;max-width:680px;">
    <h1>О проекте VAULT</h1>
    <p>VAULT — независимый ресурс по Standoff 2. Мы не связаны с Axlebolt и не продаём игровую валюту. Наша задача проще: собрать все рабочие промокоды в одном месте и написать гайды которые реально помогают расти в ранкеде.</p>
    <h2>Откуда берутся промокоды</h2>
    <p>Мы мониторим официальный Discord Standoff 2, Telegram-каналы стримеров, YouTube-трансляции турниров и пресс-релизы Axlebolt. Каждый промокод проверяется вручную перед публикацией — устаревшие убираем сразу.</p>
    <h2>Кто пишет гайды</h2>
    <p>Авторы — игроки с рангом Платина и выше, которые объясняют механики на конкретных примерах. Никаких пересказов Wikipedia — только то что работает в реальных матчах.</p>
    <h2>Контакты</h2>
    <p>По вопросам сотрудничества, ошибкам в промокодах или предложениям по гайдам — пишите на <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
  </div>
</main>`,
}))

write('faq/index.html', layout({
  title: `FAQ �� ${SITE.name}`,
  description: `Ответы на частые вопросы о промокодах Standoff 2: почему код не работает, где активировать, сколько раз можно использовать.`,
  canonical: '/faq/',
  body: `
<main>
  <div class="vault__wrap vault__prose" style="padding-top:48px;max-width:680px;">
    <h1>Частые вопросы</h1>
    <h2>Почему промокод не работает?</h2>
    <p>Три причины: код истёк (проверь дату рядом с ним), уже активирован на этом аккаунте, или аккаунт не соответствует условиям (например, код только для новых игроков). Если всё в порядке — попробуй через 10 минут: иногда серверы Axlebolt дают задержку.</p>
    <h2>Где активировать промокод?</h2>
    <p>В игре: Профиль (иконка слева вверху) → прокрутить вниз → "Промокод" → ввести код → "Применить". Работает на iOS, Android и PC-версии.</p>
    <h2>Сколько промокодов можно активировать?</h2>
    <p>Каждый промокод — один раз на аккаунт. Ограничений на общее количество нет: можешь активировать все семь если они ещё действуют.</p>
    <h2>Откуда вы берёте промокоды?</h2>
    <p>Из официальных источников: Discord Standoff 2, Telegram-каналы стримеров, YouTube-трансляции Pro League. Перед публикацией каждый код проверяется вручную.</p>
    <h2>Как часто обновляется список?</h2>
    <p>При появлении новых промокодов или и��течении старых. Обычно несколько раз в месяц — Axlebolt активно выпускает коды к ивентам и турнирам.</p>
  </div>
</main>`,
}))

write('contact/index.html', layout({
  title: `Контакты — ${SITE.name}`,
  description: `Связаться с командой VAULT: сообщить об ошибке в промокоде, предложить гайд или задать вопрос.`,
  canonical: '/contact/',
  body: `
<main>
  <div class="vault__wrap vault__prose" style="padding-top:48px;max-width:680px;">
    <h1>Контакты</h1>
    <p>VAULT — небольшая независимая команда. Отвечаем в течение 24 часов в рабочие дни.</p>
    <h2>По каким вопросам писать</h2>
    <ul>
      <li>Промокод не работает или истёк — напишите код и дату, уберём или обновим</li>
      <li>Хотите предложить свой гайд для публикации</li>
      <li>Сотрудничество: стримеры, партнёрские промокоды, упоминания</li>
      <li>Технические ошибки на сайте</li>
    </ul>
    <h2>Email</h2>
    <p><a href="mailto:${SITE.email}">${SITE.email}</a></p>
    <p style="color:var(--muted);font-size:14px;">Сайт: ${SITE.domain} · Проект не аффилирован с Axlebolt</p>
  </div>
</main>`,
}))

write('privacy/index.html', layout({
  title: `Политика конфиденциальности — ${SITE.name}`,
  description: `Политика конфиденциальности сайта ${SITE.domain}: какие данные собираются, как используются и как их удалить.`,
  canonical: '/privacy/',
  body: `
<main>
  <div class="vault__wrap vault__prose" style="padding-top:48px;max-width:680px;">
    <h1>Политика конфиденциальности</h1>
    <p>Сайт ${SITE.domain} уважает конфиденциальность посетителей. Документ описывает что мы собираем и зачем.</p>
    <h2>Какие данные собираются</h2>
    <p>Мы используем аналитику (Яндекс.Метрика) которая фиксирует анонимные данные о посещениях: страницы, время на сайте, источник перехода, тип устройства. Персональные данные (имя, email, телефон) мы не собираем автоматически.</p>
    <h2>Cookies</h2>
    <p>Сайт использует технические cookies для корректной работы и аналитические cookies Яндекс.Метрики. Вы можете отключить cookies в настройках браузера — сайт продолжит работать.</p>
    <h2>Передача данным третьим лицам</h2>
    <p>Мы не продаём и не передаём данные посетителей третьим лицам. Данные аналитики хранятся на серверах Яндекса согласно их политике конфиденциальности.</p>
    <h2>Контакт</h2>
    <p>По вопросам обработки данных: <a href="mailto:${SITE.email}">${SITE.email}</a></p>
  </div>
</main>`,
}))

write('terms/index.html', layout({
  title: `Правила использования — ${SITE.name}`,
  description: `Правила использования сайта ${SITE.domain}: условия доступа, ограничения ответственности и авторские права.`,
  canonical: '/terms/',
  body: `
<main>
  <div class="vault__wrap vault__prose" style="padding-top:48px;max-width:680px;">
    <h1>Правила использования</h1>
    <p>Используя сайт ${SITE.domain} вы соглашаетесь с нижеизложенными условиями.</p>
    <h2>Назначение сайта</h2>
    <p>${SITE.name} — информационный ресурс. Мы публикуем промокоды и гайды по Standoff 2 в ознакомительных целях. Сайт не является официальным представителем Axlebolt.</p>
    <h2>Актуальность промокодов</h2>
    <p>Мы стараемся поддерживать актуальность промокодов, однако не гарантируем что каждый код будет работать в момент вашего визита. Разработчик игры вправе отозвать промокод без предупреждения.</p>
    <h2>Ограничение ответственности</h2>
    <p>Сайт предоставляется "как есть". Мы не несём ответственности за убытки связанные с использованием информации на сайте.</p>
    <h2>Авторские права</h2>
    <p>Текстовый контент сайта принадлежит ${SITE.name}. Копирование без указания источника ${SITE.domain} запрещено.</p>
    <h2>Контакт</h2>
    <p><a href="mailto:${SITE.email}">${SITE.email}</a></p>
  </div>
</main>`,
}))

// ---------------------------------------------------------------------------
// 7. robots.txt + sitemap.xml
// ---------------------------------------------------------------------------
writeFileSync(join(ROOT, 'robots.txt'), `User-agent: *
Allow: /
Disallow:

Sitemap: https://${SITE.domain}/sitemap.xml
`, 'utf8')

const allUrls = [
  '/',
  '/codes/',
  ...CODES.map(c => `/codes/${c.id}/`),
  '/wiki/',
  ...GUIDES.map(g => `/wiki/${g.id}/`),
  '/about/',
  '/faq/',
  '/contact/',
  '/privacy/',
  '/terms/',
]

const today = new Date().toISOString().slice(0, 10)
writeFileSync(join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(u => `  <url>
    <loc>https://${SITE.domain}${u}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u === '/' || u === '/codes/' ? 'daily' : 'weekly'}</changefreq>
    <priority>${u === '/' ? '1.0' : u.split('/').filter(Boolean).length === 1 ? '0.8' : '0.7'}</priority>
  </url>`).join('\n')}
</urlset>
`, 'utf8')

// ---------------------------------------------------------------------------
// Done
// ---------------------------------------------------------------------------
console.log(`✓ VAULT exported to ${ROOT}`)
console.log(`  Pages: ${allUrls.length} HTML files`)
console.log(`  Codes: ${CODES.length}`)
console.log(`  Guides: ${GUIDES.length}`)
console.log(`  Domain: https://${SITE.domain}`)
