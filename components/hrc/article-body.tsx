import type { NewsBlock } from '@/lib/hrc-content/news'

/**
 * Renders the typed-block body of a news item or guide.
 *
 * Block schema is intentionally tiny (h / p / quote / list) so authors
 * can hand-write articles in plain TS files — no MDX toolchain. The
 * editorial styling (orange accent rules under H2s, mono "—— ▸" list
 * markers, oversized pull-quote with ASCII corner brackets) is what
 * makes the prose feel like a print magazine column rather than a
 * generic blog post.
 */
interface ArticleBodyProps {
  blocks: NewsBlock[]
}

export default function ArticleBody({ blocks }: ArticleBodyProps) {
  return (
    <div className="space-y-6 text-[#262626] leading-relaxed">
      {blocks.map((block, i) => {
        switch (block.type) {
          case 'h':
            return (
              <h2
                key={i}
                className="relative text-xl md:text-2xl font-bold text-[#0a0a0a] mt-10 mb-3 pl-5 border-l-[4px] border-[#ff6b00] leading-tight"
              >
                {block.text}
              </h2>
            )

          case 'p':
            return (
              <p
                key={i}
                className="text-base md:text-[17px] leading-[1.7] text-pretty"
              >
                {block.text}
              </p>
            )

          case 'list':
            return (
              <ul key={i} className="space-y-2.5 my-1">
                {block.items.map((item, j) => (
                  <li key={j} className="flex gap-3 items-baseline">
                    <span
                      aria-hidden="true"
                      className="font-mono text-[11px] font-bold text-[#ff6b00] flex-shrink-0 mt-1"
                    >
                      ▸ {String(j + 1).padStart(2, '0')}
                    </span>
                    <span className="text-base leading-[1.65]">{item}</span>
                  </li>
                ))}
              </ul>
            )

          case 'quote':
            return (
              <blockquote
                key={i}
                className="relative my-8 px-6 py-6 bg-[#0a0a0a] text-[#fafaf7] border-2 border-[#0a0a0a]"
              >
                {/* Decorative corner brackets — printed magazine vibe. */}
                <span
                  aria-hidden="true"
                  className="absolute -top-2 -left-2 w-3 h-3 border-t-2 border-l-2 border-[#ff6b00]"
                />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 -right-2 w-3 h-3 border-b-2 border-r-2 border-[#ff6b00]"
                />
                <p className="text-lg md:text-xl leading-snug font-medium text-balance">
                  «{block.text}»
                </p>
                {block.author && (
                  <footer className="mt-3 text-[11px] font-mono uppercase tracking-[0.18em] text-[#ff6b00]">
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
