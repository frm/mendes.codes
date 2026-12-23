import type { Metadata } from "next"

import { Paragraphs } from "@/components/RichText"
import { Social } from "@/components/Social"
import { getGlobal } from "@/lib/content"
import { optical } from "@/lib/optical"

export const metadata: Metadata = { alternates: { canonical: "/" } }

export default async function Home() {
  const { headline, intro } = await getGlobal.home()
  return (
    <section>
      <div id="home">
        <div className="t">
          <h1 style={optical(headline)}>{headline}</h1>
          <Paragraphs of={intro} className="s" />
          <Social />
        </div>
      </div>
    </section>
  )
}
