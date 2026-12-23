"use client"

import { useEffect, useRef } from "react"

/** Each script's `mount` gets the post's section and a signal that fires when the reader leaves. */
const scripts = {
  bloom: () => import("@/toys/bloom"),
  hunt: () => import("@/toys/hunt"),
  nvim: () => import("@/toys/nvim"),
  onboarding: () => import("@/toys/onboarding"),
  overhead: () => import("@/toys/overhead"),
}

export type ScriptName = keyof typeof scripts

export function Play({ script }: { script: ScriptName }) {
  const here = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const leave = new AbortController()
    scripts[script]().then(({ mount }) => {
      const post = here.current?.closest("section")
      if (post && !leave.signal.aborted) mount(post, leave.signal)
    })
    return () => leave.abort()
  }, [script])

  return <span ref={here} hidden />
}
