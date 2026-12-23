import path from "node:path"
import { fileURLToPath } from "node:url"

import { postgresAdapter } from "@payloadcms/db-postgres"
import { cloudStoragePlugin } from "@payloadcms/plugin-cloud-storage"
import { buildConfig } from "payload"
import sharp from "sharp"

import { shortText } from "@/blocks"
import { Media } from "@/collections/Media"
import { Posts } from "@/collections/Posts"
import { Talks } from "@/collections/Talks"
import { Users } from "@/collections/Users"
import { About, Home, Look, TalksPage, WritingPage } from "@/globals"
import { netlifyBlobs } from "@/lib/netlifyBlobs"
import { siteUrl } from "@/lib/site"

const here = path.dirname(fileURLToPath(import.meta.url))

if (!process.env.PAYLOAD_SECRET) throw new Error("PAYLOAD_SECRET is missing. See .env.example.")
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing. See .env.example.")

export default buildConfig({
  // The CMS accepts its sign-in cookie only from these addresses.
  csrf: [siteUrl, process.env.DEPLOY_PRIME_URL].filter((url) => url !== undefined),
  secret: process.env.PAYLOAD_SECRET,
  admin: {
    user: Users.slug,
    avatar: "default",
    importMap: { baseDir: here },
    meta: { titleSuffix: " · mendes.codes" },
  },
  collections: [Posts, Talks, Media, Users],
  globals: [Home, WritingPage, TalksPage, About, Look],
  editor: shortText,
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL, max: 5 },
    migrationDir: path.resolve(here, "migrations"),
    push: false,
  }),
  plugins: [
    cloudStoragePlugin({
      // Builds have NETLIFY set. Running functions are only promised SITE_ID.
      enabled: Boolean(process.env.NETLIFY || process.env.SITE_ID),
      alwaysInsertFields: true,
      collections: { media: { adapter: netlifyBlobs, disableLocalStorage: true } },
    }),
  ],
  graphQL: { disable: true },
  telemetry: false,
  sharp,
  typescript: { outputFile: path.resolve(here, "payload-types.ts") },
})
