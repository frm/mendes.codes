import path from "node:path"
import { fileURLToPath } from "node:url"

import { postgresAdapter } from "@payloadcms/db-postgres"
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob"
import { buildConfig } from "payload"
import sharp from "sharp"

import { shortText } from "@/blocks"
import { Media } from "@/collections/Media"
import { Posts } from "@/collections/Posts"
import { Talks } from "@/collections/Talks"
import { Users } from "@/collections/Users"
import { About, Home, Look, TalksPage, WritingPage } from "@/globals"
import { addresses } from "@/lib/site"

const here = path.dirname(fileURLToPath(import.meta.url))

if (!process.env.PAYLOAD_SECRET) throw new Error("PAYLOAD_SECRET is missing. See .env.example.")
if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing. See .env.example.")

export default buildConfig({
  // The CMS accepts its sign-in cookie only from these addresses.
  csrf: addresses,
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
    // Pictures live in Vercel Blob. Without its token, as on your own machine, they go to `media/`.
    vercelBlobStorage({
      token: process.env.BLOB_READ_WRITE_TOKEN,
      alwaysInsertFields: true,
      // Pictures are public, so readers get them straight from Vercel's network.
      collections: { media: { disablePayloadAccessControl: true } },
    }),
  ],
  graphQL: { disable: true },
  telemetry: false,
  sharp,
  typescript: { outputFile: path.resolve(here, "payload-types.ts") },
})
