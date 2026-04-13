'use client'

import { useState } from 'react'
import { X, Plus, HelpCircle } from 'lucide-react'

interface VariantsSectionProps {
  label: string
  hint: string
  variants: string[]
  maxCount: number
  maxLength: number
  placeholder?: string
  onChange: (variants: string[]) => void
}

function VariantsSection({
  label,
  hint,
  variants,
  maxCount,
  maxLength,
  placeholder,
  onChange,
}: VariantsSectionProps) {
  const handleChange = (index: number, value: string) => {
    const updated = [...variants]
    updated[index] = value
    onChange(updated)
  }

  const handleRemove = (index: number) => {
    const updated = variants.filter((_, i) => i !== index)
    onChange(updated)
  }

  const handleAdd = () => {
    if (variants.length < maxCount) {
      onChange([...variants, ''])
    }
  }

  const filledCount = variants.filter((v) => v.trim().length > 0).length

  return (
    <div className="space-y-3">
      {/* Header */}
      <div>
        <div className="flex items-center gap-1.5 mb-1">
          <span className="text-[15px] font-medium text-[#1a1a1a]">{label}</span>
          <span className="text-red-500 text-[15px]">*</span>
          <button
            type="button"
            className="text-[#aaa] hover:text-[#666] transition-colors"
            title={hint}
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[13px] text-[#888]">{hint}</p>
      </div>

      {/* Filled variants */}
      <div className="space-y-2">
        {variants.map((value, index) =>
          value.trim().length > 0 ? (
            <div key={index} className="relative flex items-start">
              <textarea
                value={value}
                onChange={(e) => handleChange(index, e.target.value)}
                maxLength={maxLength}
                rows={value.length > 50 ? 2 : 1}
                className="w-full resize-none border border-[#d9d9d9] rounded-lg px-3 py-2.5 pr-9 text-[14px] text-[#1a1a1a] placeholder:text-[#bbb] focus:outline-none focus:border-[#ffcc00] bg-white leading-snug"
              />
              {maxLength <= 30 ? null : (
                <span className="absolute right-9 bottom-2.5 text-[12px] text-[#bbb]">
                  {value.length}
                </span>
              )}
              <button
                type="button"
                onClick={() => handleRemove(index)}
                className="absolute right-2.5 top-2.5 text-[#ccc] hover:text-[#999] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : null
        )}

        {/* Empty slots */}
        {variants.length < maxCount &&
          Array.from({ length: maxCount - variants.filter((v) => v.trim().length > 0).length }).map(
            (_, i) => {
              const slotIndex = variants.length + i
              const slotNumber = filledCount + i + 1
              return (
                <input
                  key={`empty-${i}`}
                  type="text"
                  placeholder={
                    i === 0 && variants.length === 0
                      ? placeholder || `Вариант 1 из ${maxCount}`
                      : `Вариант ${slotNumber} из ${maxCount}`
                  }
                  onFocus={() => {
                    onChange([...variants, ''])
                  }}
                  onChange={(e) => {
                    const updated = [...variants, e.target.value]
                    onChange(updated)
                  }}
                  className="w-full border border-[#d9d9d9] rounded-lg px-3 py-2.5 text-[14px] text-[#1a1a1a] placeholder:text-[#bbb] focus:outline-none focus:border-[#ffcc00] bg-white"
                />
              )
            }
          ).slice(0, 1)}
      </div>

      {/* AI suggestion hint (shown when 1+ filled) */}
      {filledCount >= 1 && variants.length < maxCount && (
        <div className="space-y-2">
          <p className="text-[13px] text-[#ffaa00]">
            Директ дополнит формулировки для большей релевантности объявлений под запрос
          </p>
          <button
            type="button"
            className="text-[13px] text-[#555] border border-[#d9d9d9] rounded-full px-3.5 py-1.5 hover:border-[#aaa] hover:bg-[#fafafa] transition-colors"
          >
            Посмотреть дополнительные формулировки
          </button>
        </div>
      )}
    </div>
  )
}

export default function AdVariantsEditor() {
  const [titles, setTitles] = useState<string[]>(['Рабочий Промокод в Standoff 2', 'Промокоды в Standoff 2 для вас', 'Промокод в Стандофф 2'])
  const [texts, setTexts] = useState<string[]>(['', 'Получите эксклюзивные предложения на открытие предметов и награды'])

  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-start justify-center p-8">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-sm border border-[#e8e8e8] p-7 space-y-8">

        <VariantsSection
          label="Варианты заголовков"
          hint="Будут чередоваться, эффективные будут показываться чаще"
          variants={titles}
          maxCount={5}
          maxLength={30}
          placeholder="Вариант 1 из 5"
          onChange={setTitles}
        />

        <div className="border-t border-[#f0f0f0]" />

        <VariantsSection
          label="Варианты текстов объявлений"
          hint="Будут чередоваться, эффективные будут показываться чаще"
          variants={texts}
          maxCount={3}
          maxLength={81}
          placeholder="Вариант 1 из 3"
          onChange={setTexts}
        />

      </div>
    </div>
  )
}
