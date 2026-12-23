import { CopyButton } from "@/components/CopyButton"
import { highlight, lineNumbers } from "@/lib/highlight"
import type { CodeBlock } from "@/payload-types"

export async function CodeFigure({ code, language, filename, highlight: ranges, wrap }: CodeBlock) {
  const lines = await highlight(code.replace(/\s+$/, ""), language)
  const lit = lineNumbers(ranges)
  return (
    <figure className={wrap ? "cd wrap" : "cd"}>
      {filename && <figcaption>{filename}</figcaption>}
      <CopyButton />
      <pre>
        <code>
          {lines.map((pieces, i) => (
            <span key={i} className={lit.has(i + 1) ? "on" : undefined}>
              {pieces.map(({ text, kind }, n) =>
                kind ? (
                  <i key={n} className={kind}>
                    {text}
                  </i>
                ) : (
                  text
                ),
              )}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}
