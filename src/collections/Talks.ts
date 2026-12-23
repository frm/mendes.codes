import type { CollectionConfig } from "payload"

import { publishedOrSignedIn, signedIn } from "@/lib/access"
import { refreshAfterChange, refreshAfterDelete } from "@/lib/refresh"

export const Talks: CollectionConfig = {
  slug: "talks",
  orderable: true,
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "kind", "events", "_status"],
    description: "Drag to change the order on the page.",
  },
  access: { read: publishedOrSignedIn, create: signedIn, update: signedIn, delete: signedIn, readVersions: signedIn },
  versions: { drafts: true, maxPerDoc: 15 },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    { name: "title", type: "text", required: true },
    {
      name: "kind",
      type: "radio",
      defaultValue: "talk",
      required: true,
      options: [
        { label: "Talk", value: "talk" },
        { label: "Podcast", value: "podcast" },
      ],
    },
    {
      name: "events",
      label: "Where and when",
      type: "text",
      required: true,
      admin: { placeholder: "Balkan Ruby, 2019. Pixels Camp, 2019" },
    },
    { name: "summary", type: "textarea", required: true },
    {
      name: "links",
      type: "array",
      fields: [
        {
          type: "row",
          fields: [
            { name: "label", type: "text", required: true, admin: { placeholder: "Video" } },
            { name: "url", label: "Link", type: "text", required: true },
          ],
        },
      ],
    },
  ],
}
