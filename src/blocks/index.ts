import {
  BlocksFeature,
  FixedToolbarFeature,
  lexicalEditor,
  LinkFeature,
  ParagraphFeature,
  BoldFeature,
  ItalicFeature,
  StrikethroughFeature,
  InlineCodeFeature,
  HeadingFeature,
  UnorderedListFeature,
  OrderedListFeature,
  BlockquoteFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
} from "@payloadcms/richtext-lexical"
import type { Block } from "payload"

import toys from "@/toys/toys.json"
import { languages } from "@/lib/languages"

const toyOptions = Object.entries(toys).map(([value, { label }]) => ({ value, label }))

const inline = () => [
  ParagraphFeature(),
  BoldFeature(),
  ItalicFeature(),
  StrikethroughFeature(),
  InlineCodeFeature(),
  LinkFeature({ enabledCollections: ["posts"] }),
  InlineToolbarFeature(),
]

/** One or two paragraphs with links: page intros, the About sections. */
export const shortText = lexicalEditor({ features: inline })

const text = () => [
  ...inline(),
  HeadingFeature({ enabledHeadingSizes: ["h2", "h3", "h4"] }),
  UnorderedListFeature(),
  OrderedListFeature(),
  BlockquoteFeature(),
  HorizontalRuleFeature(),
]

const Code: Block = {
  slug: "code",
  labels: { singular: "Code", plural: "Code" },
  interfaceName: "CodeBlock",
  fields: [
    {
      type: "row",
      fields: [
        { name: "language", type: "select", defaultValue: "elixir", required: true, options: languages },
        { name: "filename", type: "text", admin: { description: "Optional. Shown above the code." } },
        {
          name: "highlight",
          label: "Lines to highlight",
          type: "text",
          admin: { placeholder: "3, 5-7" },
          validate: (value: unknown) =>
            !value ||
            /^\s*\d+(\s*-\s*\d+)?(\s*,\s*\d+(\s*-\s*\d+)?)*\s*$/.test(String(value)) ||
            "Use line numbers, such as 3, 5-7.",
        },
      ],
    },
    { name: "code", type: "code", required: true },
    { name: "wrap", label: "Wrap long lines", type: "checkbox", defaultValue: false },
  ],
}

const Video: Block = {
  slug: "video",
  interfaceName: "VideoBlock",
  fields: [
    { name: "url", label: "YouTube link", type: "text", required: true },
    { name: "title", type: "text", required: true },
    { name: "note", type: "text", admin: { description: "Optional small line under the title." } },
  ],
}

const Picture: Block = {
  slug: "picture",
  interfaceName: "PictureBlock",
  fields: [
    { name: "image", type: "upload", relationTo: "media", required: true },
    { name: "caption", type: "text" },
    { name: "wide", label: "Wider than the text", type: "checkbox", defaultValue: false },
  ],
}

const Toy: Block = {
  slug: "toy",
  labels: { singular: "Toy", plural: "Toys" },
  interfaceName: "ToyBlock",
  fields: [
    {
      name: "toy",
      type: "select",
      required: true,
      options: toyOptions,
      admin: { description: "Something to play with. Toys are built in code; this places one in the text." },
    },
  ],
}

const Steps: Block = {
  slug: "steps",
  labels: { singular: "Scroll steps", plural: "Scroll steps" },
  interfaceName: "StepsBlock",
  fields: [
    {
      name: "toy",
      type: "select",
      required: true,
      options: toyOptions,
      admin: { description: "Stays in view while the steps scroll past it." },
    },
    {
      name: "steps",
      type: "array",
      required: true,
      fields: [{ name: "text", type: "richText", required: true, editor: lexicalEditor({ features: text }) }],
    },
  ],
}

/** The body of a post. */
export const bodyEditor = lexicalEditor({
  features: () => [...text(), BlocksFeature({ blocks: [Code, Video, Picture, Toy, Steps] }), FixedToolbarFeature()],
})
