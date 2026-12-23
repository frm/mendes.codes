import { APIError, type CollectionConfig } from "payload"

import { signedIn } from "@/lib/access"
import { refreshAfterChange } from "@/lib/refresh"

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Picture", plural: "Pictures" },
  admin: { group: "Settings", description: "Up to 4 MB each." },
  access: { read: () => true, create: signedIn, update: signedIn, delete: signedIn },
  hooks: {
    beforeOperation: [
      ({ operation }) => {
        // Vercel's disk can't be written to, so say what's missing instead of failing oddly.
        if (operation === "create" && process.env.VERCEL && !process.env.BLOB_READ_WRITE_TOKEN)
          throw new APIError(
            "Connect a Blob store to the project on Vercel, with its read-write token.",
            500,
            null,
            true,
          )
      },
    ],
    afterChange: [refreshAfterChange],
  },
  upload: {
    staticDir: "media",
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"],
    imageSizes: [
      { name: "small", width: 800, withoutEnlargement: true },
      { name: "large", width: 1800, withoutEnlargement: true },
    ],
  },
  fields: [
    {
      name: "alt",
      label: "What it shows",
      type: "text",
      required: true,
      admin: { description: "Read aloud to people who can’t see it." },
    },
  ],
}
