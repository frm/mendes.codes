import { getPosts, hrefOf } from "@/lib/content"
import { site, siteUrl } from "@/lib/site"

export const dynamic = "force-static"

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)

export async function GET() {
  const items = (await getPosts()).map((post) => {
    const link = new URL(hrefOf(post), siteUrl).href
    return `<item>
<title>${escape(post.title)}</title>
<link>${escape(link)}</link>
<guid isPermaLink="true">${escape(link)}</guid>
<pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>
${post.summary ? `<description>${escape(post.summary)}</description>` : ""}
</item>`
  })
  const feed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${site.name}</title>
<link>${siteUrl}/writing</link>
<atom:link href="${siteUrl}/feed.xml" rel="self" type="application/rss+xml"/>
<description>Writing by ${site.name}</description>
<language>en</language>
${items.join("\n")}
</channel></rss>`
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
