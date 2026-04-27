/**
 * Каталог промокодов Standoff 2 — единственный источник истины для
 * страниц /hrc, /hrc/promo и /hrc/promo/[id]. Редактирование файла =
 * публикация: новые коды появляются после следующего деплоя.
 *
 * Все награды и формулировки используют только реалии Standoff 2:
 * валюта — голда, оружие — AK-47, M4A4, AWM, USP, Glock, Desert Eagle,
 * Saiga-9; активация всегда через раздел «Магазин» → подарочная иконка.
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
  free:  { label: 'Бесплатно',     color: '#16a34a' },
  gold:  { label: 'Голда',         color: '#ea580c' },
  skin:  { label: 'Скины',         color: '#0ea5e9' },
  case:  { label: 'Кейсы',         color: '#7c3aed' },
  event: { label: 'Ивенты',        color: '#dc2626' },
}

export const RARITIES: Record<PromoRarity, { label: string; color: string }> = {
  common:    { label: 'Обычный',    color: '#737373' },
  rare:      { label: 'Редкий',     color: '#0ea5e9' },
  epic:      { label: 'Эпический',  color: '#7c3aed' },
  legendary: { label: 'Легендарный',color: '#ea580c' },
}

export const PROMO_CODES: PromoCode[] = [
  {
    id: 'birthday-axlebolt',
    code: 'AXLEBOLT8',
    reward: '300 голды + кейс «Юбилейный»',
    category: 'gold',
    rarity: 'epic',
    description:
      'Промокод опубликован Axlebolt на официальном стриме в честь восьмой годовщины студии. Кейс «Юбилейный» содержит архивные скины из сезонов 2018-2020 — это коллекционные предметы, которых уже нет в обычном лутпуле кейсов.',
    howToUse: [
      'Запустите Standoff 2 и убедитесь, что вошли в свой аккаунт',
      'Откройте «Магазин» в нижнем меню',
      'Нажмите на иконку подарка в правом верхнем углу',
      'Введите AXLEBOLT8 и подтвердите активацию',
    ],
    expiresAt: '2026-05-15',
    addedAt: '2026-04-22',
  },
  {
    id: 'pass-12-free-tier',
    code: 'PASS12FREE',
    reward: '+1 уровень боевого пропуска сезона 12',
    category: 'event',
    rarity: 'rare',
    description:
      'С запуском 12-го сезона Axlebolt раздают всем игрокам бесплатный уровень боевого пропуска. Полезно тем, кто играет нерегулярно: позволяет открыть первые наградные слоты со стартовыми скинами сезона и стикерпаком сезона.',
    howToUse: [
      'Перейдите в раздел «Боевой пропуск» из главного меню',
      'Нажмите на шестерёнку настроек в правом верхнем углу',
      'Выберите «Ввести код»',
      'Введите PASS12FREE и нажмите «Применить»',
    ],
    expiresAt: '2026-06-30',
    addedAt: '2026-03-14',
  },
  {
    id: 'rust-legacy-comeback',
    code: 'RUSTLEGACY',
    reward: 'Скин USP «Ржавый блок» + значок «Олдскул»',
    category: 'skin',
    rarity: 'legendary',
    description:
      'В апреле 2026-го Axlebolt вернули в маппул карту Rust из 2019 года — фанаты ждали этого годами. По случаю возврата раздают эксклюзивный скин USP «Ржавый блок» и значок «Олдскул», который виден другим игрокам в матче.',
    howToUse: [
      'Откройте «Магазин» в Standoff 2',
      'Перейдите в раздел «Сезонные награды»',
      'Введите RUSTLEGACY',
      'Скин и значок появятся в инвентаре сразу',
    ],
    expiresAt: '2026-07-01',
    addedAt: '2026-04-10',
  },
  {
    id: 'welcome-newbie-pack',
    code: 'WELCOMETOSO2',
    reward: '100 голды + базовый скин AK-47 «Линии»',
    category: 'free',
    rarity: 'common',
    description:
      'Стартовый код для новых аккаунтов Standoff 2. Голды хватит на один кейс среднего уровня, а скин AK-47 «Линии» — это базовый рисунок без редкости, но он сразу делает инвентарь не пустым. Активен только на аккаунтах младше 7 дней.',
    howToUse: [
      'Создайте новый аккаунт или войдите в существующий',
      'В главном меню откройте «Профиль» → «Промокод»',
      'Введите WELCOMETOSO2',
      'Награда придёт сразу после ввода',
    ],
    expiresAt: null,
    addedAt: '2025-09-01',
  },
  {
    id: 'twitch-drop-knife',
    code: 'STREAMDROP',
    reward: 'Случайный нож базовой редкости',
    category: 'skin',
    rarity: 'epic',
    description:
      'Twitch Drops для Standoff 2 запустили в начале 2026 года. Чтобы получить нож, нужно: привязать аккаунт Twitch к Standoff 2, посмотреть 30 минут любого стрима с тегом Standoff 2, а затем ввести код в магазине.',
    howToUse: [
      'Привяжите Twitch к Standoff 2 в настройках профиля',
      'Откройте twitch.tv и найдите стрим с тегом Standoff 2',
      'Смотрите минимум 30 минут (вкладка может быть свёрнута)',
      'В магазине: «Дропы» → введите STREAMDROP',
    ],
    expiresAt: null,
    addedAt: '2026-01-15',
  },
  {
    id: 'discord-verified-bonus',
    code: 'SO2DISCORD',
    reward: '150 голды + значок «Дискордянин»',
    category: 'gold',
    rarity: 'rare',
    description:
      'Раздаётся в официальном Discord-сервере Standoff 2 после прохождения верификации по номеру телефона. Код привязывается к Discord ID, перепродажа невозможна. Значок отображается в профиле и виден другим игрокам.',
    howToUse: [
      'Зайдите на discord.gg/standoff2',
      'Пройдите верификацию SMS у бота #verify',
      'В канале #промокоды нажмите «Получить код»',
      'Скопируйте полученный код и введите его в Standoff 2',
    ],
    expiresAt: null,
    addedAt: '2025-11-20',
  },
  {
    id: 'sakura-spring-skin',
    code: 'SAKURASKIN',
    reward: 'M4A4 «Цветение» (Restricted)',
    category: 'skin',
    rarity: 'epic',
    description:
      'Тематический сезонный скин с пиксельным узором сакуры на M4A4. Имеет StatTrak-версию (выпадает с шансом ~1%). Активация — только один раз и только до окончания весны. Соответствует выходу карты Sakura.',
    howToUse: [
      'Откройте «Магазин» и перейдите в «Сезон»',
      'Нажмите «Активировать весенний код»',
      'Введите SAKURASKIN',
      'Скин появится в инвентаре сразу',
    ],
    expiresAt: '2026-06-01',
    addedAt: '2026-03-21',
  },
  {
    id: 'event-hunter-glock',
    code: 'EVENTHUNTER',
    reward: 'Glock «Охотник» + 100 голды',
    category: 'event',
    rarity: 'epic',
    description:
      'Открывается только после прохождения 100% заданий трёх сезонных ивентов подряд. Скин Glock «Охотник» имеет уникальную анимацию извлечения и не продаётся в магазине — только за этот промокод.',
    howToUse: [
      'Выполните 100% заданий любого ивента Standoff 2',
      'Выполните 100% заданий следующего ивента',
      'Выполните 100% заданий третьего ивента подряд',
      'В меню «Достижения» введите EVENTHUNTER',
    ],
    expiresAt: null,
    addedAt: '2025-12-01',
  },
  {
    id: 'comeback-after-60-days',
    code: 'WEMISSU',
    reward: '200 голды + 5 кейсов «Возвращение»',
    category: 'gold',
    rarity: 'epic',
    description:
      'Если вы не заходили в Standoff 2 более 60 дней, при следующем входе откроется приветственный экран с предложением активировать этот код. Кейсы «Возвращение» содержат архивные скины из старых сезонов, которые больше не доступны.',
    howToUse: [
      'Не заходите в игру минимум 60 суток',
      'При следующем запуске откроется приветственный экран',
      'Нажмите «Получить подарок»',
      'Введите WEMISSU и подтвердите',
    ],
    expiresAt: null,
    addedAt: '2025-10-15',
  },
  {
    id: 'cyber-sticker-pack',
    code: 'CYBERPACK26',
    reward: 'Набор стикеров «Кибер-2026» × 3',
    category: 'free',
    rarity: 'common',
    description:
      'Тематический стикерпак с фирменными неоновыми элементами интерфейса 2026 года. Стикеры можно клеить на любое оружие в инвентаре Standoff 2, но при чистке скина они снимаются. Бесплатно, без ограничений по уровню аккаунта.',
    howToUse: [
      'Откройте «Магазин» → вкладка «Стикеры»',
      'Нажмите «��ктивировать код»',
      'Введите CYBERPACK26',
      'Стикеры появятся в разделе «Расходники»',
    ],
    expiresAt: null,
    addedAt: '2026-02-08',
  },
  {
    id: 'mobile-real-device-bonus',
    code: 'GOMOBILE',
    reward: '75 голды + 3 кейса «Стартовый»',
    category: 'gold',
    rarity: 'rare',
    description:
      'Бонус для аккаунтов, ранее использовавших только эмулятор. Если вы перешли на настоящий телефон, система предложит этот код. Часть кампании Axlebolt по борьбе с эмуляторными аккаунтами в ранкеде.',
    howToUse: [
      'Установите Standoff 2 на свой телефон',
      'Войдите в существующий аккаунт',
      'Сыграйте минимум один матч с мобильного',
      'В магазине введите GOMOBILE',
    ],
    expiresAt: null,
    addedAt: '2026-01-30',
  },
  {
    id: 'referral-bring-friend',
    code: 'BRINGFRIEND',
    reward: '+50 голды новичку, +200 голды другу',
    category: 'free',
    rarity: 'rare',
    description:
      'Реферальная система Standoff 2 работает через постоянный код. Если друг введёт его в первые 24 часа после регистрации, на ваш профиль придёт бонус 200 голды, когда друг достигнет 5-го уровня. Лимит — до 10 рефералов в месяц.',
    howToUse: [
      'Новичок: зарегистрируйтесь и в первые 24 часа введите BRINGFRIEND',
      'Откройте профиль → «Промокод»',
      'Активируйте — сразу получите 50 голды',
      'Пригласивший получит 200 голды, когда вы достигнете 5-го уровня',
    ],
    expiresAt: null,
    addedAt: '2025-08-10',
  },
  {
    id: 'esports-winter-major',
    code: 'ESPORTSWIN',
    reward: '100 голды + наклейка «Standoff Esports 2026»',
    category: 'event',
    rarity: 'common',
    description:
      'Раздавался после Standoff 2 Winter Major 2026, где победила команда Team Empire. Сейчас код уже истёк, но мы оставили его в каталоге для архивных целей. Аналогичный код будет на Summer Major.',
    howToUse: [
      'Код истёк, активация невозможна',
      'Записан в архив для истории промокодов',
      'Следите за каталогом FRAG, чтобы не пропустить следующий ивент',
    ],
    expiresAt: '2026-02-28',
    addedAt: '2026-02-25',
  },
  {
    id: 'spring-tournament-cup',
    code: 'SPRINGCUP26',
    reward: 'Доступ к финалам + 50 голды за матч',
    category: 'event',
    rarity: 'rare',
    description:
      'В марте 2026-го Axlebolt провели Standoff 2 Spring Cup — турнир с призовым фондом 1.5 млн рублей. Промокод давал зрителям бесплатный билет на финалы и автоматическое начисление 50 голды за каждый просмотренный матч.',
    howToUse: [
      'Код больше не работает',
      'Архивная запись для документации',
      'Следите за анонсами Summer Cup 2026',
    ],
    expiresAt: '2026-03-28',
    addedAt: '2026-03-01',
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
