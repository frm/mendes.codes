"use client"

import { useEffect, useRef, useState } from "react"

import { Drop } from "@/components/icons"

/** Follows the system until someone switches. Switching back to what the system uses goes back to following it. */
export function ThemeDrop() {
  const [dark, setDark] = useState(false)
  const button = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)")
    const show = () => {
      const chosen = document.documentElement.dataset.mode
      const on = chosen ? chosen === "dark" : system.matches
      document.documentElement.classList.toggle("dk", on)
      setDark(on)
    }
    show()
    system.addEventListener("change", show)
    return () => system.removeEventListener("change", show)
  }, [])

  function toggle() {
    const root = document.documentElement
    const next = !dark
    const followSystem = next === matchMedia("(prefers-color-scheme: dark)").matches
    if (followSystem) delete root.dataset.mode
    else root.dataset.mode = next ? "dark" : "light"
    try {
      if (followSystem) localStorage.removeItem("theme")
      else localStorage.setItem("theme", root.dataset.mode!)
    } catch {
      // Private windows may refuse storage. The choice then lasts until the page closes.
    }
    root.classList.toggle("dk", next)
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
