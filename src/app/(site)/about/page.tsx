import type { Metadata } from "next"

import { Inline, nodesOf, Paragraphs, textOf } from "@/components/RichText"
import { Social } from "@/components/Social"
import { getGlobal } from "@/lib/content"
import { optical } from "@/lib/optical"

export async function generateMetadata(): Promise<Metadata> {
  const { intro } = await getGlobal.about()
  return { title: "About", description: textOf(nodesOf(intro)), alternates: { canonical: "/about" } }
}

export default async function About() {
  const { intro, sections } = await getGlobal.about()
  return (
    <section className="page">
      <div className="t">
        <h1 style={optical("About")}>About</h1>
        <Paragraphs of={intro} className="in" />
        <Social />
        <dl className="ab">
          {sections?.map(({ id, label, text }) => (
            <div key={id}>
              <dt>{label}</dt>
              {nodesOf(text).map((node, i) => (
                <dd key={i}>
                  <Inline nodes={node.children} icons />
                </dd>
              ))}
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
