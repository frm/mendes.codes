import type { SerializedEditorState, SerializedLexicalNode } from "@payloadcms/richtext-lexical/lexical"
import { Fragment, type ReactNode } from "react"

import { GitHub, Mail, X } from "@/components/icons"
import { SmartLink } from "@/components/SmartLink"
import { hrefOf } from "@/lib/content"
import { optical } from "@/lib/optical"
import { site } from "@/lib/site"

/** Lexical's nodes, as loosely as this file needs them. */
export type Node = SerializedLexicalNode & {
  [key: string]: unknown
  children?: Node[]
  text?: string
  format?: number | string
  tag?: string
  fields?: Record<string, unknown>
}

export const nodesOf = (state: unknown): Node[] => ((state as SerializedEditorState)?.root?.children ?? []) as Node[]

export const textOf = (nodes: Node[] = []): string => nodes.map((n) => n.text ?? textOf(n.children)).join("")

const marks = [
  [1, "strong"],
  [2, "em"],
  [4, "s"],
  [16, "code"],
] as const

type Link = { url?: string; linkType?: string; doc?: { value?: unknown } }

function address({ url, linkType, doc }: Link = {}) {
  if (linkType !== "internal") return url || "#"
  const to = doc?.value as Parameters<typeof hrefOf>[0] | undefined
  return to?.slug ? hrefOf(to) : "/writing"
}

/** On About, the links to Fernando himself start with an icon. */
const icons: Record<string, () => ReactNode> = { [`mailto:${site.email}`]: Mail, [site.github]: GitHub, [site.x]: X }

type Options = { icons?: boolean }

export function Inline({ nodes = [], ...options }: { nodes?: Node[] } & Options): ReactNode {
  return nodes.map((node, i) => {
    if (node.type === "linebreak") return <br key={i} />

    if (node.type === "link" || node.type === "autolink") {
      const href = address(node.fields as Link)
      const Icon = options.icons ? icons[href] : undefined
      if (Icon === X && textOf(node.children) === "X")
        return (
          <SmartLink key={i} href={href} className="xl" aria-label="X">
            <X />
          </SmartLink>
        )
      return (
        <SmartLink key={i} href={href}>
          {Icon && <Icon />}
          <Inline nodes={node.children} />
        </SmartLink>
      )
    }

    if (node.type !== "text") return <Inline key={i} nodes={node.children} {...options} />

    return (
      <Fragment key={i}>
        {marks.reduceRight<ReactNode>(
          (inner, [bit, Tag]) => (Number(node.format) & bit ? <Tag>{inner}</Tag> : inner),
          node.text,
        )}
      </Fragment>
    )
  })
}

/** A page's intro: its paragraphs, each with the class the page wants. */
export function Paragraphs({ of, className, ...options }: { of: unknown; className?: string } & Options) {
  return nodesOf(of).map((node, i) => (
    <p key={i} className={className} style={className === "in" ? optical(textOf(node.children)) : undefined}>
      <Inline nodes={node.children} {...options} />
    </p>
  ))
}
