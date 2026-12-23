import type { CSSProperties } from "react"

import { CopyButton } from "@/components/CopyButton"
import { highlight, lineNumbers, type Piece } from "@/lib/highlight"
import type { CodeBlock } from "@/payload-types"

/** How far in a line starts, so that on a phone the rest of it can wrap to just past that. */
function indent(pieces: Piece[]) {
  const spaces = pieces
    .map(({ text }) => text)
    .join("")
    .search(/\S/)
  return spaces > 0 ? ({ "--in": spaces } as CSSProperties) : undefined
}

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
            <span key={i} className={lit.has(i + 1) ? "on" : undefined} style={indent(pieces)}>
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
