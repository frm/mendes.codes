import type { CSSProperties } from "react"

/* Big letters carry more empty space on their left than small text does. Pull each title back by its own first
   letter's share, in thousandths of an em of Libre Franklin, so it lines up with the text below it. */
const share: Record<string, number> = {}
for (const [
  ,
  letter,
  n,
] of "A32B72C55D72E72F72G55H72I72J32K72L72M72N72O56P72Q56R72S43T44U63V32W33X30Y29Z35a21b57c32d34e32f21g8h58i55j-40k58l56m57n57o32p57q34r57s20t21u51v19w20x16y18z24".matchAll(
  /(\D)(-?\d+)/g,
))
  share[letter] = Number(n)

export function optical(text: string): CSSProperties | undefined {
  const n = share[text.trim()[0]]
  return n ? { marginLeft: `calc(1px - ${n / 1000}em)` } : undefined
}
