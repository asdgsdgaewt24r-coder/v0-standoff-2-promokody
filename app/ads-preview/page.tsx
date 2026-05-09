'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'

const creatives = [
  {
    id: 1,
    image: '/ads/creative-1.jpg',
    headline: '300 гемов — бесплатно',
    description: 'Выполни 3 простых задания и получи гемы на счёт прямо сейчас.',
    cta: 'Получить гемы',
    tag: 'Хит',
    tagColor: 'bg-yellow-400 text-black',
  },
  {
    id: 2,
    image: '/ads/creative-2.jpg',
    headline: 'Brawl Pass Plus бесплатно',
    description: 'Открой сундук с наградами — Brawl Pass Plus уже ждёт тебя.',
    cta: 'Забрать сейчас',
    tag: 'Популярное',
    tagColor: 'bg-purple-500 text-white',
  },
  {
    id: 3,
    image: '/ads/creative-3.jpg',
    headline: 'Осталось мало времени',
    description: 'Акция заканчивается через 24 часа. Не упусти 300 гемов бесплатно.',
    cta: 'Успеть забрать',
    tag: 'Срочно',
    tagColor: 'bg-red-500 text-white',
  },
]

export default function AdsPreviewPage() {
  const [active, setActive] = useState(0)

  return (
    <div className="min-h-screen bg-[#0e0b1e] flex flex-col items-center justify-center p-6 font-sans">
      <h1 className="text-white text-2xl font-bold mb-2 text-center">
        Карусель ВК АДС — Превью
      </h1>
      <p className="text-white/50 text-sm mb-8 text-center">
        3 креатива · тематика «300 гемов бесплатно»
      </p>

      {/* Карусель */}
      <div className="w-full max-w-sm">
        {/* Карточка */}
        <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-[#1a1040] shadow-2xl">
          {/* Тег */}
          <div className="absolute top-3 left-3 z-10">
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${creatives[active].tagColor}`}>
              {creatives[active].tag}
            </span>
          </div>

          {/* Изображение */}
          <div className="relative w-full aspect-square">
            <Image
              src={creatives[active].image}
              alt={creatives[active].headline}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1a1040] via-transparent to-transparent" />
          </div>

          {/* Текст */}
          <div className="p-4">
            <h2 className="text-white font-bold text-lg leading-tight mb-1">
              {creatives[active].headline}
            </h2>
            <p className="text-white/60 text-sm leading-relaxed mb-4">
              {creatives[active].description}
            </p>
            <Link
              href="/brawl-pass"
              className="block w-full text-center bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-bold py-3 rounded-xl text-sm shadow-lg shadow-orange-500/30 hover:opacity-90 transition-opacity"
            >
              {creatives[active].cta}
            </Link>
          </div>
        </div>

        {/* Точки-переключатели */}
        <div className="flex items-center justify-center gap-3 mt-5">
          {creatives.map((_, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`rounded-full transition-all duration-300 ${
                active === i
                  ? 'w-8 h-3 bg-yellow-400'
                  : 'w-3 h-3 bg-white/30 hover:bg-white/50'
              }`}
              aria-label={`Креатив ${i + 1}`}
            />
          ))}
        </div>

        {/* Кнопки навигации */}
        <div className="flex gap-3 mt-4">
          <button
            onClick={() => setActive((prev) => (prev - 1 + creatives.length) % creatives.length)}
            className="flex-1 py-2 rounded-xl border border-white/20 text-white/60 hover:text-white hover:border-white/40 text-sm transition-colors"
          >
            ← Назад
          </button>
          <button
            onClick={() => setActive((prev) => (prev + 1) % creatives.length)}
            className="flex-1 py-2 rounded-xl border border-white/20 text-white/60 hover:text-white hover:border-white/40 text-sm transition-colors"
          >
            Вперёд →
          </button>
        </div>
      </div>

      {/* Список всех карточек */}
      <div className="w-full max-w-2xl mt-10 grid grid-cols-3 gap-4">
        {creatives.map((c, i) => (
          <button
            key={c.id}
            onClick={() => setActive(i)}
            className={`rounded-xl overflow-hidden border-2 transition-all duration-200 ${
              active === i ? 'border-yellow-400 scale-105' : 'border-white/10 opacity-60 hover:opacity-80'
            }`}
          >
            <div className="relative aspect-square w-full">
              <Image src={c.image} alt={c.headline} fill className="object-cover" />
            </div>
            <div className="bg-[#1a1040] p-2">
              <p className="text-white text-xs font-semibold truncate">{c.headline}</p>
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium mt-1 inline-block ${c.tagColor}`}>
                {c.tag}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Инфо для скачивания */}
      <div className="mt-8 w-full max-w-2xl bg-white/5 rounded-xl p-4 border border-white/10">
        <p className="text-white/70 text-sm font-semibold mb-2">Файлы для загрузки в ВК АДС:</p>
        <div className="flex flex-col gap-1">
          {creatives.map((c) => (
            <a
              key={c.id}
              href={c.image}
              download
              className="text-yellow-400 hover:text-yellow-300 text-sm underline underline-offset-2"
            >
              Скачать креатив {c.id} — {c.headline}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
