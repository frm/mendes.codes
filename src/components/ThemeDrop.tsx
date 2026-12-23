"use client"

import { useEffect, useRef, useState } from "react"

import { Drop } from "@/components/icons"
import { isNight } from "@/lib/sun"

function wear(dark: boolean) {
  document.documentElement.classList.toggle("dk", dark)
  document
    .querySelector<HTMLMetaElement>("meta[name=theme-color]")
    ?.setAttribute("content", dark ? "#090909" : "#f6f6f4")
}

/** Dark from sunset to sunrise in Porto, until someone switches. Switching back goes back to following the sun. */
export function ThemeDrop() {
  const [dark, setDark] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const show = () => {
      const chosen = document.documentElement.dataset.mode
      const on = chosen ? chosen === "dark" : isNight()
      wear(on)
      setDark(on)
    }
    show()
    const clock = setInterval(show, 60_000)
    return () => clearInterval(clock)
  }, [])

  function toggle() {
    const root = document.documentElement
    const next = !dark
    const followSun = next === isNight()
    if (followSun) delete root.dataset.mode
    else root.dataset.mode = next ? "dark" : "light"
    try {
      if (followSun) localStorage.removeItem("theme")
      else localStorage.setItem("theme", root.dataset.mode!)
    } catch {
      // Private windows may refuse storage. The choice then lasts until the page closes.
    }
    wear(next)
    setDark(next)
    button.current!.classList.remove("go")
    void button.current!.offsetWidth
    button.current!.classList.add("go")
  }

  const label = `Switch to ${dark ? "light" : "dark"} theme`
  return (
    <button type="button" id="theme" ref={button} onClick={toggle} aria-label={label} title={label}>
      <Drop />
    </button>
  )
}
