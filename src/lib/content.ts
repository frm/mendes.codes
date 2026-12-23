import { cache } from "react"

import { draftMode } from "next/headers"
import { getPayload } from "payload"

import config from "@payload-config"
import type { Post } from "@/payload-types"

const cms = () => getPayload({ config })

export const getGlobal = {
  home: cache(async () => (await cms()).findGlobal({ slug: "home", depth: 1 })),
  writing: cache(async () => (await cms()).findGlobal({ slug: "writing", depth: 1 })),
  talks: cache(async () => (await cms()).findGlobal({ slug: "talks-page", depth: 1 })),
  about: cache(async () => (await cms()).findGlobal({ slug: "about", depth: 1 })),
  look: cache(async () => (await cms()).findGlobal({ slug: "look" })),
}

/** Every published post, newest first, without the text. */
export const getPosts = cache(async () => {
  const { docs } = await (
    await cms()
  ).find({
    collection: "posts",
    where: { _status: { equals: "published" } },
    sort: "-publishedAt",
    pagination: false,
    depth: 0,
    select: {
      title: true,
      listTitle: true,
      slug: true,
      kind: true,
      url: true,
      summary: true,
      publishedAt: true,
      updatedAt: true,
    },
  })
  return docs
})

export const getPost = cache(async (slug: string): Promise<Post | undefined> => {
  const { isEnabled: draft } = await draftMode()
  const { docs } = await (
    await cms()
  ).find({
    collection: "posts",
    where: {
      and: [
        { slug: { equals: slug } },
        { kind: { equals: "hosted" } },
        ...(draft ? [] : [{ _status: { equals: "published" } }]),
      ],
    },
    draft,
    limit: 1,
    depth: 1,
  })
  return docs[0]
})

export const getTalks = cache(async () => {
  const { docs } = await (
    await cms()
  ).find({
    collection: "talks",
    where: { _status: { equals: "published" } },
    sort: "_order",
    pagination: false,
    depth: 0,
  })
  return docs
})

type Listed = Pick<Post, "kind" | "url" | "slug">
export const hrefOf = (post: Listed) => (post.kind === "link" && post.url ? post.url : `/writing/${post.slug}`)
