import type { Metadata } from "next"
import { draftMode } from "next/headers"
import { notFound } from "next/navigation"

import { Play, type ScriptName } from "@/components/Play"
import { designs, sectionsOf, toysOf } from "@/components/PostBody"
import { nodesOf } from "@/components/RichText"
import { Sections } from "@/components/Sections"
import { SmartLink } from "@/components/SmartLink"
import { getPost, getPosts, hrefOf } from "@/lib/content"
import { day, month } from "@/lib/dates"
import { optical } from "@/lib/optical"
import { site } from "@/lib/site"
import toys from "@/toys/toys.json"

import "@/styles/post.css"
import "@/toys/panel.css"
import "@/toys/onboarding.css"
import "@/toys/nvim.css"
import "@/toys/overhead.css"
import "@/toys/hunt.css"
import "@/toys/bloom.css"

type Args = { params: Promise<{ slug: string }> }

export async function generateStaticParams() {
  return (await getPosts()).filter((post) => post.kind === "hosted").map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const post = await getPost((await params).slug)
  if (!post) return {}
  const description = post.summary ?? undefined
  return {
    title: post.title,
    description,
    alternates: { canonical: hrefOf(post) },
    openGraph: {
      title: post.title,
      description,
      type: "article",
      publishedTime: post.publishedAt,
      authors: [site.name],
      url: hrefOf(post),
    },
  }
}

export default async function PostPage({ params }: Args) {
  const post = await getPost((await params).slug)
  if (!post) notFound()

  const nodes = nodesOf(post.body)
  const sections = sectionsOf(nodes)
  const design = post.design ?? "default"
  const { className, Body } = designs[design]
  const scripts = [...new Set(toysOf(nodes).map((name) => toys[name].script as ScriptName))]
  const show = post.dateStyle === "month" ? month : day
  const stamp = post.publishedAt.slice(0, post.dateStyle === "month" ? 7 : 10)
  const { name, url } = post.firstPublished ?? {}

  // "Next" goes back in time, and from the first post round to the newest.
  const posts = (await getPosts()).filter((p) => p.kind === "hosted")
  const at = posts.findIndex((p) => p.id === post.id)
  const next = posts.length > 1 ? posts[(at + 1) % posts.length] : undefined

  return (
    <section className={`page post ${className}`.trim()} key={post.id}>
      <div className="t">
        <h1 style={optical(post.title)}>{post.title}</h1>
        <aside className="rl">
          {(await draftMode()).isEnabled && (
            <p>
              Draft. <a href="/preview?leave">Leave preview</a>
            </p>
          )}
          <p>
            <time dateTime={stamp}>{show(post.publishedAt)}</time>
            {post.updatedOn && (
              <>
                , updated <time dateTime={post.updatedOn.slice(0, 7)}>{month(post.updatedOn)}</time>
              </>
            )}
          </p>
          {name && <p>First published on the {url ? <SmartLink href={url}>{name}</SmartLink> : name}</p>}
          {sections.length > 2 && <Sections sections={sections} locked={design === "hunt"} />}
          {design === "hunt" && <HuntRail />}
        </aside>
        <Body
          nodes={nodes}
          next={
            next && (
              <div className="lead next">
                <span>Next</span>
                <SmartLink href={hrefOf(next)} style={optical(next.listTitle || next.title)}>
                  {next.listTitle || next.title}
                </SmartLink>
              </div>
            )
          }
        />
        {scripts.map((script) => (
          <Play key={script} script={script} />
        ))}
      </div>
    </section>
  )
}

/** The treasure hunt's clock, against the 29 hours it took. Its script fills these in. */
function HuntRail() {
  return (
    <>
      <p className="mode" hidden>
        <button type="button" />
      </p>
      <p className="clk">
        <span>You</span> <b>00:00:00</b>
        <br />
        <span>Me</span> <b>29:00:00</b>
      </p>
    </>
  )
}
