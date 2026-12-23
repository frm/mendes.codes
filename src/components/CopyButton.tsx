"use client"

import { useState, type MouseEvent } from "react"

export function CopyButton() {
  const [label, setLabel] = useState("Copy")

  async function copy({ currentTarget }: MouseEvent<HTMLButtonElement>) {
    const code = currentTarget.parentElement!.querySelector("code")!
    try {
      await navigator.clipboard.writeText(code.textContent!.replace(/\n$/, ""))
      setLabel("Copied")
    } catch {
      getSelection()?.selectAllChildren(code)
      setLabel("Selected")
    }
    setTimeout(() => setLabel("Copy"), 1600)
  }

  return (
    <button type="button" onClick={copy}>
      {label}
    </button>
  )
}
