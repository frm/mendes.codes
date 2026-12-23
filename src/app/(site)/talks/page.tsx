import type { Metadata } from "next"

import { nodesOf, Paragraphs, textOf } from "@/components/RichText"
import { SmartLink } from "@/components/SmartLink"
import { getGlobal, getTalks } from "@/lib/content"
import { optical } from "@/lib/optical"
import type { Talk } from "@/payload-types"

export async function generateMetadata(): Promise<Metadata> {
  const { intro } = await getGlobal.talks()
  return { title: "Talks", description: textOf(nodesOf(intro)), alternates: { canonical: "/talks" } }
}

function Entry({ talk, as: Heading }: { talk: Talk; as: "h2" | "h3" }) {
  return (
    <div className="talk">
      <Heading style={optical(talk.title)}>{talk.title}</Heading>
      <p className="ev">{talk.events}</p>
      <p className="su">{talk.summary}</p>
      <p>
        {talk.links?.map(({ id, label, url }) => (
          <SmartLink key={id} href={url} aria-label={`${label}: ${talk.title}`}>
            {label}
          </SmartLink>
        ))}
      </p>
    </div>
  )
}

export default async function Talks() {
  const [{ intro }, all] = await Promise.all([getGlobal.talks(), getTalks()])
  const podcasts = all.filter((t) => t.kind === "podcast")
  return (
    <section className="page">
      <div className="t">
        <h1 style={optical("Talks")}>Talks</h1>
        <Paragraphs of={intro} className="in" />
        {all
          .filter((t) => t.kind === "talk")
          .map((talk) => (
            <Entry key={talk.id} talk={talk} as="h2" />
          ))}
        {podcasts.length > 0 && (
          <div className="pod">
            <h2 style={optical("Podcasts")}>Podcasts</h2>
            {podcasts.map((talk) => (
              <Entry key={talk.id} talk={talk} as="h3" />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
