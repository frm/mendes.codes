import { Fragment, type ReactNode } from "react"

import { CodeFigure } from "@/components/CodeFigure"
import { Inline, type Node, nodesOf, textOf } from "@/components/RichText"
import { ToyBox, type ToyName } from "@/components/ToyBox"
import { Video } from "@/components/Video"
import { optical } from "@/lib/optical"
import { slugify } from "@/lib/slug"
import type { CodeBlock, Media, PictureBlock, StepsBlock, ToyBlock, VideoBlock } from "@/payload-types"

type AnyBlock = CodeBlock | VideoBlock | PictureBlock | ToyBlock | StepsBlock

const blockOf = (node: Node) => (node.type === "block" ? (node.fields as unknown as AnyBlock) : undefined)
const toyOf = (node: Node) => {
  const block = blockOf(node)
  return block?.blockType === "toy" ? (block.toy as ToyName) : undefined
}
/** The hunt's puzzles are the toys that hold back the rest of the story. */
const puzzleOf = (node: Node) => toyOf(node)?.match(/^hunt-(?!mode|tally)(\w+)$/)?.[1]

/** Every section heading, in order, including the ones inside scroll steps. */
export function sectionsOf(nodes: Node[]) {
  let after: string | undefined
  const found: { id: string; title: string; after?: string }[] = []
  const walk = (list: Node[]) => {
    for (const node of list) {
      after = puzzleOf(node) ?? after
      if (node.type === "heading" && node.tag === "h2") {
        const title = textOf(node.children)
        found.push({ id: slugify(title), title, after })
      }
      const block = blockOf(node)
      if (block?.blockType === "steps") block.steps.forEach((step) => walk(nodesOf(step.text)))
    }
  }
  walk(nodes)
  return found
}

/** The toys a post uses, so the page loads only their scripts and styles. */
export function toysOf(nodes: Node[]): ToyName[] {
  return nodes.flatMap((node) => {
    const block = blockOf(node)
    if (block?.blockType === "toy") return [block.toy as ToyName]
    if (block?.blockType === "steps")
      return [block.toy as ToyName, ...block.steps.flatMap((step) => toysOf(nodesOf(step.text)))]
    return []
  })
}

function Picture({ image, caption, wide }: PictureBlock) {
  const { url, alt, width, height, sizes } = image as Media
  if (!url) return null
  const srcSet = [sizes?.small, sizes?.large]
    .flatMap((s) => (s?.url && s.width ? [`${s.url} ${s.width}w`] : []))
    .join(", ")
  return (
    <figure className={wide ? "pic wide" : "pic"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        srcSet={srcSet || undefined}
        sizes={wide ? "(max-width: 960px) 100vw, 904px" : "(max-width: 650px) 100vw, 608px"}
        alt={alt}
        width={width ?? undefined}
        height={height ?? undefined}
        loading="lazy"
        decoding="async"
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  )
}

function Block({ node }: { node: Node }) {
  const block = blockOf(node)
  switch (block?.blockType) {
    case "code":
      return <CodeFigure {...block} />
    case "video":
      return <Video url={block.url} title={block.title} note={block.note} />
    case "picture":
      return <Picture {...block} />
    case "toy":
      return <ToyBox name={block.toy as ToyName} />
    default:
      return null
  }
}

export function Prose({ nodes }: { nodes: Node[] }) {
  return nodes.map((node, i): ReactNode => {
    const inline = <Inline nodes={node.children} />
    switch (node.type) {
      case "paragraph":
        return textOf(node.children) ? <p key={i}>{inline}</p> : null
      case "heading": {
        const Tag = node.tag as "h2" | "h3" | "h4"
        if (Tag !== "h2") return <Tag key={i}>{inline}</Tag>
        const title = textOf(node.children)
        const id = slugify(title)
        return (
          <h2 key={i} id={id} style={optical(title)}>
            {inline}
            <a className="an" href={`#${id}`} aria-label="Link to this section">
              #
            </a>
          </h2>
        )
      }
      case "quote":
        return <blockquote key={i}>{inline}</blockquote>
      case "horizontalrule":
        return <hr key={i} />
      case "list": {
        const Tag = node.tag as "ul" | "ol"
        return (
          <Tag key={i}>
            {node.children?.map((item, n) => (
              <li key={n}>
                <ListItem item={item} />
              </li>
            ))}
          </Tag>
        )
      }
      default:
        return <Block key={i} node={node} />
    }
  })
}

function ListItem({ item }: { item: Node }) {
  const nested = item.children?.filter((n) => n.type === "list") ?? []
  return (
    <>
      <Inline nodes={item.children?.filter((n) => n.type !== "list")} />
      {nested.length > 0 && <Prose nodes={nested} />}
    </>
  )
}

/** Split a list of nodes at the ones that `test` picks out: [before, picked, after, picked, after…]. */
function splitAt(nodes: Node[], test: (node: Node) => boolean) {
  const parts: { cut?: Node; nodes: Node[] }[] = [{ nodes: [] }]
  for (const node of nodes) {
    if (test(node)) parts.push({ cut: node, nodes: [] })
    else parts.at(-1)!.nodes.push(node)
  }
  return parts
}

function Default({ nodes, next }: Props) {
  return (
    <>
      <div className="pr">
        <Prose nodes={nodes} />
      </div>
      {next}
    </>
  )
}

/** The drawing stands beside the story and follows it, one step at a time. */
function Beside({ nodes, next }: Props) {
  return (
    <>
      {splitAt(nodes, (n) => blockOf(n)?.blockType === "steps").map(({ cut, nodes }, i) => {
        const steps = cut && (blockOf(cut) as StepsBlock)
        return (
          <Fragment key={i}>
            {steps && (
              <div className="lab">
                <ToyBox name={steps.toy as ToyName} />
                <div className="sts pr">
                  {steps.steps.map((step, n) => (
                    <div className="stp" key={step.id ?? n}>
                      <Prose nodes={nodesOf(step.text)} />
                    </div>
                  ))}
                </div>
              </div>
            )}
            {nodes.length > 0 && (
              <div className="pr">
                <Prose nodes={nodes} />
              </div>
            )}
          </Fragment>
        )
      })}
      {next}
    </>
  )
}

/** Each puzzle hides what comes after it until it is solved, or until the reader asks to just read. */
function Hunt({ nodes, next }: Props) {
  const parts = splitAt(nodes, (n) => Boolean(puzzleOf(n)))
  const puzzleAfter = (i: number) => parts[i + 1]?.cut && <ToyBox name={toyOf(parts[i + 1].cut!)!} />
  return (
    <div className="hb">
      {parts.map(({ cut, nodes }, i) => {
        const inside = (
          <>
            <div className="pr">
              <Prose nodes={nodes} />
            </div>
            {puzzleAfter(i)}
            {i === parts.length - 1 && next}
          </>
        )
        return cut ? (
          <div key={i} className="rv" data-after={puzzleOf(cut)} hidden>
            {inside}
          </div>
        ) : (
          <Fragment key={i}>{inside}</Fragment>
        )
      })}
    </div>
  )
}

type Props = { nodes: Node[]; next: ReactNode }

/** One entry for each design a post can have. A new custom design starts here. */
export const designs = {
  default: { className: "", Body: Default },
  bloom: { className: "bf", Body: Beside },
  hunt: { className: "hu", Body: Hunt },
}
