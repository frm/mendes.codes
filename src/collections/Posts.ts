import type { CollectionConfig } from "payload"

import { bodyEditor } from "@/blocks"
import { publishedOrSignedIn, signedIn } from "@/lib/access"
import { refreshAfterChange, refreshAfterDelete } from "@/lib/refresh"
import { slugify } from "@/lib/slug"

const hosted = (data: { kind?: string }) => data?.kind !== "link"
const link = (data: { kind?: string }) => data?.kind === "link"

export const Posts: CollectionConfig = {
  slug: "posts",
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "publishedAt", "kind", "_status"],
    preview: (doc) => (doc.kind === "link" ? (doc.url as string) : `/preview?slug=${doc.slug}`),
  },
  defaultSort: "-publishedAt",
  access: { read: publishedOrSignedIn, create: signedIn, update: signedIn, delete: signedIn, readVersions: signedIn },
  versions: { drafts: { autosave: { interval: 1500 } }, maxPerDoc: 30 },
  hooks: { afterChange: [refreshAfterChange], afterDelete: [refreshAfterDelete] },
  fields: [
    {
      name: "kind",
      type: "radio",
      defaultValue: "hosted",
      required: true,
      options: [
        { label: "Hosted here", value: "hosted" },
        { label: "Link to another site", value: "link" },
      ],
    },
    { name: "title", type: "text", required: true },
    { name: "url", label: "Link", type: "text", required: true, admin: { condition: link, placeholder: "https://" } },
    {
      name: "summary",
      type: "textarea",
      admin: { description: "Shown on Writing while this is the latest post, in search results and in the feed." },
    },
    { name: "body", type: "richText", editor: bodyEditor, admin: { condition: hosted } },
    {
      name: "publishedAt",
      label: "Date",
      type: "date",
      required: true,
      index: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: "sidebar", date: { pickerAppearance: "dayOnly", displayFormat: "d MMMM yyyy" } },
    },
    {
      name: "slug",
      label: "Address",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { position: "sidebar", description: "mendes.codes/writing/… Made from the title if left empty." },
      hooks: {
        beforeValidate: [
          ({ value, data }) =>
            typeof value === "string" && value.trim() ? slugify(value) : data?.title ? slugify(data.title) : value,
        ],
      },
    },
    {
      name: "listTitle",
      label: "Title in lists",
      type: "text",
      admin: { position: "sidebar", description: "Only if it should differ from the title." },
    },
    {
      name: "design",
      type: "select",
      defaultValue: "default",
      required: true,
      admin: { position: "sidebar", condition: hosted, description: "Custom designs live in the code." },
      options: [
        { label: "Default", value: "default" },
        { label: "Beside a drawing (bloom filters)", value: "bloom" },
        { label: "Opens as you solve it (treasure hunt)", value: "hunt" },
      ],
    },
    {
      name: "dateStyle",
      label: "Show the date as",
      type: "select",
      defaultValue: "day",
      admin: { position: "sidebar", condition: hosted },
      options: [
        { label: "10 September 2020", value: "day" },
        { label: "September 2020", value: "month" },
      ],
    },
    {
      name: "updatedOn",
      label: "Rewritten on",
      type: "date",
      admin: {
        position: "sidebar",
        condition: hosted,
        date: { pickerAppearance: "monthOnly", displayFormat: "MMMM yyyy" },
      },
    },
    {
      name: "firstPublished",
      label: "First published on",
      type: "group",
      admin: { position: "sidebar", condition: hosted },
      fields: [
        { name: "name", type: "text", admin: { placeholder: "Subvisual blog" } },
        { name: "url", label: "Link", type: "text" },
      ],
    },
  ],
}
