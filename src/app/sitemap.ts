import type { MetadataRoute } from "next"

import { getPosts, hrefOf } from "@/lib/content"
import { siteUrl } from "@/lib/site"

export const dynamic = "force-static"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await getPosts()).filter((post) => post.kind === "hosted")
  return [
    ...["/", "/writing", "/talks", "/about"].map((path) => ({ url: new URL(path, siteUrl).href })),
    ...posts.map((post) => ({ url: new URL(hrefOf(post), siteUrl).href, lastModified: post.updatedAt })),
  ]
}
