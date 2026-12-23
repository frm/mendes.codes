import { card, cardSize } from "@/lib/card"
import { site } from "@/lib/site"

export const alt = site.name
export const size = cardSize
export const contentType = "image/png"

export default function Image() {
  return card(site.name)
}
