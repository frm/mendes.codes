"use client"

import { useState } from "react"

const idOf = (url: string) => url.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/)?.[1]
const startOf = (url: string) => url.match(/[?&]t=(\d+)/)?.[1]

/** A title card. YouTube is only contacted once someone presses play. */
export function Video({ url, title, note }: { url: string; title: string; note?: string | null }) {
  const [playing, setPlaying] = useState(false)
  const id = idOf(url)

  if (playing && id)
    return (
      <iframe
        className="vid"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0${startOf(url) ? `&start=${startOf(url)}` : ""}`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      />
    )

  return (
    <a
      className="vid"
      href={url}
      aria-label={`Play ${title}`}
      onClick={(event) => {
        // A modified click still opens YouTube in a new tab, like any other link.
        if (!id || event.metaKey || event.ctrlKey || event.shiftKey) return
        event.preventDefault()
        setPlaying(true)
      }}
    >
      <span className="vt">{title}</span>
      {note && <span className="vs">{note}</span>}
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6 3.5v17L20.5 12z" />
      </svg>
    </a>
  )
}
