import { getStore } from "@netlify/blobs"
import type { Adapter } from "@payloadcms/plugin-cloud-storage/types"

const store = () => getStore({ name: "pictures", consistency: "strong" })

/** Keeps uploaded pictures in Netlify Blobs, because a function's disk doesn't last. */
export const netlifyBlobs: Adapter = () => ({
  name: "netlify-blobs",
  handleUpload: async ({ file }) => {
    const bytes = new Uint8Array(file.buffer)
    await store().set(file.filename, bytes.buffer, { metadata: { type: file.mimeType } })
  },
  handleDelete: async ({ filename }) => {
    await store().delete(filename)
  },
  staticHandler: async (_req, { params }) => {
    const found = await store().getWithMetadata(params.filename, { type: "stream" })
    if (!found) return new Response("Not found", { status: 404 })
    return new Response(found.data, {
      headers: {
        "Content-Type": String(found.metadata.type ?? "application/octet-stream"),
        // An SVG can carry scripts. This keeps them from running if someone opens the file itself.
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=31536000, immutable",
        ETag: found.etag ?? "",
      },
    })
  },
})
