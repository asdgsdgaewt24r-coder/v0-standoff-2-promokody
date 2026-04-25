import type { NewsBlock } from '@/lib/hrc-content/news'

/**
 * Renders the typed-block body of a news item or guide. We use a
 * deliberately tiny block schema (h/p/quote/list) so authors can hand-
 * write articles in TS files without an MDX toolchain. Each block
 * gets the same vertical spacing for consistent reading rhythm.
 */
interface ArticleBodyProps {
  blocks: NewsBlock[]
}

export default function ArticleBody({ blocks }: ArticleBodyProps) {
  return (
    <div className="space-y-5 text-slate-700 leading-relaxed">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'h':
            return (
              <h2
                key={i}
                className="text-xl md:text-2xl font-semibold text-slate-900 mt-8 mb-2"
              >
                {block.text}
              </h2>
            )
          case 'p':
            return (
              <p key={i} className="text-base text-pretty">
                {block.text}
              </p>
            )
          case 'list':
            return (
              <ul key={i} className="space-y-2 ml-1">
                {block.items.map((item, j) => (
                  <li key={j} className="flex gap-3">
                    <span
                      className="mt-2 w-1.5 h-1.5 rounded-full bg-orange-500 flex-shrink-0"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )
          case 'quote':
            return (
              <blockquote
                key={i}
                className="border-l-4 border-orange-500 bg-orange-50 px-5 py-4 rounded-r-xl"
              >
                <p className="text-slate-800 italic">{block.text}</p>
                {block.author && (
                  <footer className="text-sm text-slate-500 mt-2 not-italic">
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
