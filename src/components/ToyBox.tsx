import type { HTMLAttributes } from "react"

import toys from "@/toys/toys.json"

export type ToyName = keyof typeof toys

/** A toy's markup. React leaves the inside alone; the toy's own script brings it to life (see Play). */
export function ToyBox({ name }: { name: ToyName }) {
  const toy = toys[name] as { tag?: string; attrs: HTMLAttributes<HTMLElement>; html: string } | undefined
  if (!toy) return null
  const Tag = (toy.tag ?? "div") as "div"
  return <Tag {...toy.attrs} dangerouslySetInnerHTML={{ __html: toy.html }} />
}
