import type { Field, GlobalConfig } from "payload"

import { shortText } from "@/blocks"
import { signedIn } from "@/lib/access"
import { refreshAfterGlobal } from "@/lib/refresh"

const page = (slug: string, label: string, fields: Field[]): GlobalConfig => ({
  slug,
  label,
  admin: { group: "Pages" },
  access: { read: () => true, update: signedIn, readVersions: signedIn },
  versions: { max: 15 },
  hooks: { afterChange: [refreshAfterGlobal] },
  fields,
})

const intro: Field = { name: "intro", type: "richText", editor: shortText, required: true }

export const Home = page("home", "Home", [{ name: "headline", type: "textarea", required: true }, intro])
export const WritingPage = page("writing", "Writing", [intro])
export const TalksPage = page("talks-page", "Talks", [intro])
export const About = page("about", "About", [
  intro,
  {
    name: "sections",
    type: "array",
    fields: [
      { name: "label", type: "text", required: true },
      { name: "text", type: "richText", editor: shortText, required: true },
    ],
  },
])

export const Look: GlobalConfig = {
  slug: "look",
  label: "Look",
  admin: { group: "Settings" },
  access: { read: () => true, update: signedIn },
  hooks: { afterChange: [refreshAfterGlobal] },
  fields: [
    {
      name: "accentMode",
      label: "Accent colour",
      type: "radio",
      defaultValue: "fixed",
      required: true,
      options: [
        { label: "One colour", value: "fixed" },
        { label: "A new one every day (at midnight in Lisbon)", value: "daily" },
      ],
    },
    {
      name: "accent",
      label: "Colour",
      type: "select",
      defaultValue: "oxblood",
      required: true,
      admin: { condition: (data) => data?.accentMode !== "daily" },
      options: [
        { label: "Oxblood", value: "oxblood" },
        { label: "Emerald", value: "emerald" },
        { label: "Plum", value: "plum" },
        { label: "Persimmon", value: "persimmon" },
        { label: "Red", value: "red" },
      ],
    },
    {
      name: "ink",
      label: "When the pointer pulls the ink apart",
      type: "radio",
      defaultValue: "accent",
      required: true,
      options: [
        { label: "Show the accent inside", value: "accent" },
        { label: "Keep it black", value: "black" },
      ],
    },
  ],
}
