import type { CSSProperties } from "react"

/* Big letters carry more empty space on their left than small text does. Pull each line back by its own first
   letter's share, in thousandths of an em of Libre Franklin, so its edge lands under the name in the menu.
   In bold, round letters go a touch further, because they look indented when they're level. */
const edges = (all: string) => Object.fromEntries(all.split(" ").map((one) => [one[0], Number(one.slice(1))]))
const bold = edges(
  "046 141 238 330 436 534 646 732 842 939 A32 B72 C55 D72 E72 F72 G55 H72 I72 J32 K72 L72 M72 N72 O56 P72 Q56 R72 S43 T34 U63 V32 W33 X30 Y29 Z35 a21 b57 c32 d34 e32 f21 g8 h58 i55 j-40 k58 l56 m57 n57 o32 p57 q34 r57 s20 t21 u51 v19 w20 x16 y18 z24",
)
const regular = edges(
  "066 149 249 341 445 550 666 741 861 955 A44 B97 C65 D97 E97 F97 G65 H97 I97 J40 K97 L97 M97 N97 O65 P97 Q65 R97 S47 T42 U87 V44 W46 X42 Y40 Z47 a37 b77 c46 d48 e46 f24 g24 h78 i74 j-44 k78 l77 m77 n77 o46 p77 q48 r77 s25 t24 u70 v27 w30 x24 y26 z31",
)

export function optical(text: string, share = bold): CSSProperties | undefined {
  const n = share[text.trim()[0]]
  return n === undefined ? undefined : { marginLeft: `calc(1.2px - ${n / 1000}em)` }
}

export const opticalText = (text: string) => optical(text, regular)
