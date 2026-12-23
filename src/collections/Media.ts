import type { CollectionConfig } from "payload"

import { signedIn } from "@/lib/access"
import { refreshAfterChange } from "@/lib/refresh"

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Picture", plural: "Pictures" },
  admin: { group: "Settings" },
  access: { read: () => true, create: signedIn, update: signedIn, delete: signedIn },
  hooks: { afterChange: [refreshAfterChange] },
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
