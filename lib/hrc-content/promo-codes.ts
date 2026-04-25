/**
 * Hardcoded Standoff 2 promocode catalog.
 *
 * This is the single source of truth that powers /hrc, /hrc/promo and
 * /hrc/promo/[id]. Editing the file = publishing — Direct picks the
 * change up on next deploy with no DB round-trip.
 *
 * Each code carries:
 *   - id           stable URL slug (do not change once shipped)
 *   - code         the actual string the user copies into the game
 *   - reward       short tag shown on cards ("Голда", "Скин ножа")
 *   - category     one of CATEGORIES keys, used by filters on /hrc/promo
 *   - rarity       drives the colored chip on the card
 *   - description  one-paragraph plain text shown on the detail page
 *   - howToUse     numbered steps the user should follow in-game
 *   - expiresAt    ISO date or null. Used to surface "ends soon" badges.
 *   - addedAt      ISO date for "new" badge + sorting
 */
export type PromoCategory = 'free' | 'gold' | 'skin' | 'case' | 'event'
export type PromoRarity = 'common' | 'rare' | 'epic' | 'legendary'

export interface PromoCode {
  id: string
  code: string
  reward: string
  category: PromoCategory
  rarity: PromoRarity
  description: string
  howToUse: string[]
  expiresAt: string | null
  addedAt: string
}

export const CATEGORIES: Record<PromoCategory, { label: string; color: string }> = {
  free:  { label: 'Бесплатные', color: '#10b981' },
  gold:  { label: 'Голда',      color: '#f59e0b' },
  skin:  { label: 'Скины',      color: '#3b82f6' },
  case:  { label: 'Кейсы',      color: '#8b5cf6' },
  event: { label: 'Ивенты',     color: '#ef4444' },
}

export const RARITIES: Record<PromoRarity, { label: string; color: string }> = {
  common:    { label: 'Обычный',     color: '#9ca3af' },
  rare:      { label: 'Редкий',      color: '#3b82f6' },
  epic:      { label: 'Эпический',   color: '#8b5cf6' },
  legendary: { label: 'Легендарный', color: '#f59e0b' },
}

export const PROMO_CODES: PromoCode[] = [
  {
    id: 'standoff-welcome-2026',
    code: 'WELCOME2026',
    reward: '500 голды + кейс новичка',
    category: 'gold',
    rarity: 'epic',
    description:
      'Стартовый промокод 2026 года для всех новых аккаунтов. Активируется один раз и даёт 500 голды плюс гарантированный кейс новичка с шансом получить редкое оружие. Идеально подходит игрокам, которые только установили Standoff 2.',
    howToUse: [
      'Открой Standoff 2 и зайди в свой профиль',
      'Перейди в раздел «Настройки» → «Промокод»',
      'Введи код WELCOME2026 точно в верхнем регистре',
      'Нажми «Активировать» и получи награду в инвентаре',
    ],
    expiresAt: '2026-06-30',
    addedAt: '2026-04-20',
  },
  {
    id: 'free-knife-spring',
    code: 'SPRING-KNIFE-26',
    reward: 'Скин ножа «Весенний клинок»',
    category: 'skin',
    rarity: 'legendary',
    description:
      'Эксклюзивный весенний скин ножа с уникальной анимацией осмотра. Ограниченная серия — после окончания акции активация невозможна. Один из самых редких скинов сезона.',
    howToUse: [
      'Убедись, что аккаунту больше 7 дней',
      'Открой меню «Промокод» в настройках',
      'Введи SPRING-KNIFE-26 целиком, с дефисами',
      'Перезайди в игру если скин не появился сразу',
    ],
    expiresAt: '2026-05-31',
    addedAt: '2026-04-18',
  },
  {
    id: 'gold-1000-april',
    code: 'GOLD1000APR',
    reward: '1000 голды',
    category: 'gold',
    rarity: 'rare',
    description:
      'Месячный промокод на 1000 голды. Можно потратить на кейсы, скины или прокачку Боевого пропуска. Выдаётся один раз на аккаунт, повторная активация не сработает.',
    howToUse: [
      'Запусти игру и зайди в основное меню',
      'Открой «Магазин» → вкладка «Промокод»',
      'Введи код GOLD1000APR без пробелов',
      'Голда зачислится в течение минуты',
    ],
    expiresAt: '2026-04-30',
    addedAt: '2026-04-15',
  },
  {
    id: 'free-case-daily',
    code: 'DAILYBOX26',
    reward: 'Бесплатный кейс «Ежедневный»',
    category: 'case',
    rarity: 'common',
    description:
      'Активируется неограниченное количество раз — но только один раз в сутки на один аккаунт. Гарантированно даёт случайный предмет обычного или редкого качества. Лучший способ ежедневно пополнять инвентарь без затрат.',
    howToUse: [
      'Заходи в игру каждый день',
      'Открывай «Промокод» → вводи DAILYBOX26',
      'Получай кейс — открыть можно сразу',
      'Возвращайся завтра для повторной активации',
    ],
    expiresAt: null,
    addedAt: '2026-04-10',
  },
  {
    id: 'event-tournament-pass',
    code: 'TURN-PASS-2026',
    reward: 'Пропуск турнира + 200 голды',
    category: 'event',
    rarity: 'epic',
    description:
      'Промокод выпущен к весеннему турниру 2026. Активирует доступ к турнирному лобби, специальным режимам и матчам с трансляцией. Дополнительно начисляет 200 голды на покупку турнирных скинов.',
    howToUse: [
      'Аккаунту должно быть минимум 14 дней',
      'Зайди в раздел «Турниры» в главном меню',
      'Нажми «Ввести код» и активируй TURN-PASS-2026',
      'Выбери команду или зарегистрируйся как соло',
    ],
    expiresAt: '2026-06-15',
    addedAt: '2026-04-08',
  },
  {
    id: 'skin-awp-dragon',
    code: 'AWP-DRAGON',
    reward: 'AWP «Дракон» (без статтрака)',
    category: 'skin',
    rarity: 'epic',
    description:
      'Снайперская винтовка AWP с уникальной раскраской «Дракон». Восточный мотив, проработанная текстура и эффект свечения при попадании. Скин не имеет статтрака, но выглядит впечатляюще.',
    howToUse: [
      'Открой «Инвентарь» → «Промокод»',
      'Введи AWP-DRAGON, дефис обязателен',
      'Скин появится во вкладке «Снайперские винтовки»',
      'Экипируй через меню оружия',
    ],
    expiresAt: '2026-05-20',
    addedAt: '2026-04-05',
  },
  {
    id: 'free-200-gold',
    code: 'FREE200GLD',
    reward: '200 голды',
    category: 'free',
    rarity: 'common',
    description:
      'Простой бесплатный промокод на 200 голды. Без условий, активирует любой аккаунт уровня 5+. Хороший способ начать копить на крупную покупку.',
    howToUse: [
      'Достигни 5 уровня аккаунта (это быстро)',
      'Открой меню «Промокод»',
      'Введи FREE200GLD',
      'Голда придёт мгновенно',
    ],
    expiresAt: null,
    addedAt: '2026-04-03',
  },
  {
    id: 'event-easter-2026',
    code: 'EASTER2026',
    reward: 'Пасхальный кейс + 300 голды',
    category: 'event',
    rarity: 'rare',
    description:
      'Пасхальный ивент 2026: тематический кейс с весенними скинами в форме яиц и кроликов. Бонусом — 300 голды. Активен до конца апреля, потом промокод сгорит.',
    howToUse: [
      'Зайди в игру в период с 5 по 30 апреля',
      'Активируй EASTER2026 в меню промокодов',
      'Открой пасхальный кейс из инвентаря',
      'Получи случайный весенний скин',
    ],
    expiresAt: '2026-04-30',
    addedAt: '2026-04-01',
  },
  {
    id: 'skin-glock-neon',
    code: 'GLOCK-NEON-26',
    reward: 'Glock-18 «Неон»',
    category: 'skin',
    rarity: 'rare',
    description:
      'Пистолет Glock-18 с неоновой раскраской — стильный стартовый скин. Подсвечивается в тёмных режимах. Подходит для всех режимов игры включая ранкед.',
    howToUse: [
      'Аккаунт должен быть не младше 3 дней',
      'Введи GLOCK-NEON-26 в раздел «Промокод»',
      'Найди скин в категории «Пистолеты»',
      'Установи как основной для Glock-18',
    ],
    expiresAt: '2026-05-15',
    addedAt: '2026-03-28',
  },
  {
    id: 'gold-summer-bundle',
    code: 'SUM2026BUNDLE',
    reward: '750 голды + 2 кейса',
    category: 'gold',
    rarity: 'epic',
    description:
      'Большой летний пакет: 750 голды и два премиум-кейса с шансом легендарных предметов. Промокод активируется только раз на аккаунт — выбирай момент с умом.',
    howToUse: [
      'Прочитай условия — это разовый код',
      'Открой меню профиля → «Промокод»',
      'Введи SUM2026BUNDLE одной строкой',
      'Открывай кейсы по одному, чтобы видеть результат',
    ],
    expiresAt: '2026-08-31',
    addedAt: '2026-03-25',
  },
  {
    id: 'free-sticker-pack',
    code: 'STICKERS26',
    reward: 'Набор наклеек на оружие',
    category: 'free',
    rarity: 'common',
    description:
      'Набор из 5 случайных наклеек на оружие. Можно клеить на любой ствол в инвентаре. Не влияет на геймплей, но сильно меняет внешний вид.',
    howToUse: [
      'Активируй STICKERS26 в меню промокодов',
      'Открой инвентарь → «Наклейки»',
      'Выбери наклейку и оружие для применения',
      'Используй кнопку «Наклеить» на нужном слоте',
    ],
    expiresAt: null,
    addedAt: '2026-03-20',
  },
  {
    id: 'event-anniversary',
    code: 'ANNIVERSARY-7',
    reward: 'Юбилейный скин + 1500 голды',
    category: 'event',
    rarity: 'legendary',
    description:
      'Промокод выпущен к 7-летию Standoff 2. Даёт уникальный юбилейный скин AK-47 с цифрой «7» и 1500 голды. Самая щедрая раздача года — спеши активировать.',
    howToUse: [
      'Зайди в игру до конца ивента',
      'Открой раздел «События» в главном меню',
      'Введи ANNIVERSARY-7 с дефисом',
      'Скин появится в категории «Винтовки»',
    ],
    expiresAt: '2026-05-10',
    addedAt: '2026-03-15',
  },
]

export function getPromoCodeById(id: string): PromoCode | undefined {
  return PROMO_CODES.find((p) => p.id === id)
}

/** Sorted newest-first — used by /hrc and /hrc/promo. */
export function getPromoCodesSorted(): PromoCode[] {
  return [...PROMO_CODES].sort(
    (a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime(),
  )
}
