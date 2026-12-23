"use client"

import { useEffect, useRef } from "react"

type Section = { id: string; title: string; after?: string }

/** The list of sections beside a post. It marks the one being read. */
export function Sections({ sections, locked }: { sections: Section[]; locked: boolean }) {
  const list = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const post = list.current!.closest("section")!
    const line = post.matches(".bf") ? 0.56 : 0.4
    const mark = () => {
      const atEnd = document.documentElement.scrollHeight - innerHeight - scrollY < 40
      let now = ""
      for (const h of post.querySelectorAll(".pr h2"))
        if (h.getClientRects().length && (atEnd || h.getBoundingClientRect().top < innerHeight * line)) now = h.id
      for (const a of list.current!.querySelectorAll("a")) a.classList.toggle("now", a.hash === `#${now}`)
    }
    mark()
    addEventListener("scroll", mark, { passive: true })
    return () => removeEventListener("scroll", mark)
  }, [])

  return (
    <div className="toc" role="navigation" aria-label="Sections" ref={list}>
      {sections.map(({ id, title, after }) =>
        // In the treasure hunt, a section can't be reached until the puzzle before it is solved.
        locked ? (
          <a key={id} data-to={`#${id}`} data-after={after} href={after ? undefined : `#${id}`}>
            {title}
          </a>
        ) : (
          <a key={id} href={`#${id}`}>
            {title}
          </a>
        ),
      )}
    </div>
  )
}
