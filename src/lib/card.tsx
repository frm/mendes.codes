import { readFile } from "node:fs/promises"
import path from "node:path"

import { ImageResponse } from "next/og"

import { site } from "@/lib/site"

export const cardSize = { width: 1200, height: 630 }

const file = (name: string) => readFile(path.join(process.cwd(), "src", name))

/** The picture that goes with a shared link: a title beside a still of the ink. */
export async function card(title: string) {
  const [font, ink] = await Promise.all([file("fonts/libre-franklin-latin-700-normal.woff"), file("lib/ink-still.jpg")])
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", fontFamily: "Franklin", color: "#0b0b0b" }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img
        src={`data:image/jpeg;base64,${ink.toString("base64")}`}
        width={1200}
        height={630}
        style={{ position: "absolute" }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 900,
          padding: "64px 0 68px 72px",
        }}
      >
        <div style={{ fontSize: 30, letterSpacing: "-0.01em" }}>{title === site.name ? "" : site.name}</div>
        <div style={{ fontSize: title.length > 48 ? 62 : 76, lineHeight: 1.06, letterSpacing: "-0.035em" }}>
          {title}
        </div>
      </div>
    </div>,
    { ...cardSize, fonts: [{ name: "Franklin", data: font, weight: 700 }] },
  )
}
