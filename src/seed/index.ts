/* Puts the site's first content into an empty database: `npm run seed`. It stops if there are posts already. */
import { getPayload } from "payload"

import config from "@payload-config"

import content from "./content.json" with { type: "json" }

const payload = await getPayload({ config })
const context = { skipRefresh: true }

const { totalDocs } = await payload.count({ collection: "posts" })
if (totalDocs > 0) {
  payload.logger.warn("There are posts already, so nothing was changed.")
  process.exit(0)
}

const { posts, talks, pages } = content as any

await payload.updateGlobal({ slug: "home", data: pages.home, context })
await payload.updateGlobal({ slug: "writing", data: pages.writing, context })
await payload.updateGlobal({ slug: "talks-page", data: pages.talks, context })
await payload.updateGlobal({ slug: "about", data: pages.about, context })
await payload.updateGlobal({ slug: "look", data: { accentMode: "fixed", accent: "oxblood", ink: "accent" }, context })
for (const data of posts)
  await payload.create({ collection: "posts", data: { ...data, _status: "published" }, context })
for (const data of talks)
  await payload.create({ collection: "talks", data: { ...data, _status: "published" }, context })

payload.logger.info(`Added ${posts.length} posts and ${talks.length} talks.`)
process.exit(0)
