"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

import { startInk } from "@/ink/ink"

/** The ink lives in the layout, so it keeps flowing from page to page. */
export function Ink() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const ink = useRef<ReturnType<typeof startInk>>(null)
  const path = usePathname()

  useEffect(() => {
    const first = !ink.current
    ink.current ??= startInk(canvas.current!)
    const post = document.querySelector("main > .post")
    ink.current.visit(post ? 1 : path === "/" ? 0 : 0.45, first)

    // Posts: the ink steps back once you start reading and returns at the end.
    const floor = post?.matches(".bf, .hu") ? 0 : 0.16
    const fade = () => {
      const left = document.documentElement.scrollHeight - innerHeight - scrollY
      canvas.current!.style.opacity = post ? String(Math.max(floor, 1 - scrollY / 420, 1 - left / 420)) : "1"
    }
    fade()
    addEventListener("scroll", fade, { passive: true })
    return () => removeEventListener("scroll", fade)
  }, [path])

  return <canvas id="c" ref={canvas} aria-hidden="true" />
}
