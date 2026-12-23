import type { Metadata } from "next"

import { nodesOf, Paragraphs, textOf } from "@/components/RichText"
import { SmartLink } from "@/components/SmartLink"
import { getGlobal, getPosts, hrefOf } from "@/lib/content"
import { year } from "@/lib/dates"
import { optical } from "@/lib/optical"

export async function generateMetadata(): Promise<Metadata> {
  const { intro } = await getGlobal.writing()
  return { title: "Writing", description: textOf(nodesOf(intro)), alternates: { canonical: "/writing" } }
}

export default async function Writing() {
  const [{ intro }, [latest, ...rest]] = await Promise.all([getGlobal.writing(), getPosts()])
  const title = latest?.listTitle || latest?.title
  return (
    <section className="page">
      <div className="t">
        <h1 style={optical("Writing")}>Writing</h1>
        <Paragraphs of={intro} className="in" />
        {latest && (
          <div className="lead">
            <span>Latest</span>
            <SmartLink href={hrefOf(latest)} style={optical(title)}>
              {title}
            </SmartLink>
            {latest.summary && <p>{latest.summary}</p>}
          </div>
        )}
        <ul className="ls">
          {rest.map((post) => (
            <li key={post.id}>
              <span>{year(post.publishedAt)}</span>
              <SmartLink href={hrefOf(post)}>{post.listTitle || post.title}</SmartLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
