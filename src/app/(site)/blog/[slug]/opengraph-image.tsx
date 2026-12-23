import { card, cardSize } from "@/lib/card"
import { getPost, getPosts } from "@/lib/content"
import { site } from "@/lib/site"

export const alt = `A post by ${site.name}`
export const size = cardSize
export const contentType = "image/png"

export async function generateStaticParams() {
  return (await getPosts()).filter((post) => post.kind === "hosted").map(({ slug }) => ({ slug }))
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug)
  return card(post?.title ?? site.name)
}
