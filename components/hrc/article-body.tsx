import type { NewsBlock } from '@/lib/hrc-content/news'

/**
 * Renders typed article blocks (heading / paragraph / quote / list).
 *
 * Visual style: standard portal article. Comfortable reading width,
 * generous line height, slate-700 text, blue accent on H2 left rule,
 * clean blockquote with a left bar. No editorial decoration.
 */
interface ArticleBodyProps {
  blocks: NewsBlock[]
}

export default function ArticleBody({ blocks }: ArticleBodyProps) {
  return (
    <div className="space-y-5 text-slate-700">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'h':
            return (
              <h2
                key={i}
                className="text-xl md:text-2xl font-semibold text-slate-900 mt-10 mb-2 leading-tight pl-4 border-l-4 border-blue-600"
              >
                {block.text}
              </h2>
            )

          case 'p':
            return (
              <p
                key={i}
                className="text-base md:text-[17px] leading-[1.75] text-pretty"
              >
                {block.text}
              </p>
            )

          case 'list':
            return (
              <ul key={i} className="space-y-2 my-1 list-none">
                {block.items.map((item, j) => (
                  <li key={j} className="flex gap-3 items-baseline">
                    <span
                      aria-hidden="true"
                      className="flex-shrink-0 mt-2 inline-block w-1.5 h-1.5 rounded-full bg-blue-600"
                    />
                    <span className="text-base leading-[1.7]">{item}</span>
                  </li>
                ))}
              </ul>
            )

          case 'quote':
            return (
              <blockquote
                key={i}
                className="my-8 rounded-lg bg-slate-50 border-l-4 border-blue-600 px-5 py-4"
              >
                <p className="text-base md:text-lg leading-relaxed text-slate-800 italic text-pretty">
                  «{block.text}»
                </p>
                {block.author && (
                  <footer className="mt-3 text-sm text-slate-500 not-italic">
                    — {block.author}
                  </footer>
                )}
              </blockquote>
            )
        }
      })}
    </div>
  )
}
