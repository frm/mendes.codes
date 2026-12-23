import { createHighlighterCore, type ThemeRegistration } from "shiki/core"
import { createJavaScriptRegexEngine } from "shiki/engine/javascript"

/* Shiki finds out what each piece of code is; the site's own stylesheet decides its colour, because the colours
   follow the accent and the theme. Each made-up colour below stands for one class: k keyword, m module or type,
   a atom or number, s string, f function, c comment, p punctuation. */
const classes = {
  "#000001": "k",
  "#000002": "m",
  "#000003": "a",
  "#000004": "s",
  "#000005": "f",
  "#000006": "c",
  "#000007": "p",
}
type Colour = keyof typeof classes

const rule = (foreground: Colour, scope: string[]) => ({ scope, settings: { foreground } })
const theme: ThemeRegistration = {
  name: "ink",
  type: "light",
  fg: "#000000",
  bg: "#ffffff",
  settings: [
    rule("#000007", ["punctuation", "keyword.operator", "meta.brace"]),
    rule("#000001", [
      "keyword",
      "storage",
      "keyword.operator.new",
      "keyword.operator.expression",
      "keyword.operator.logical.python",
    ]),
    rule("#000003", [
      "constant",
      "variable.other.constant",
      "support.constant",
      "entity.other.attribute-name",
      "variable.other.readwrite.module",
      "punctuation.definition.constant",
      "punctuation.definition.variable",
      "variable.other.normal.shell",
      "variable.other.special.shell",
      "variable.other.positional.shell",
      "variable.other.bracket.shell",
      "constant.other.option",
      "variable.other.readwrite.instance",
      "support.type.property-name",
    ]),
    rule("#000002", [
      "entity.name.type",
      "entity.name.class",
      "entity.name.namespace",
      "entity.name.module",
      "entity.other.inherited-class",
      "support.class",
      "support.type",
      "variable.other.constant.ruby",
      "entity.name.type.module.elixir",
      "variable.language",
    ]),
    rule("#000005", ["entity.name.function", "support.function", "entity.name.command", "entity.name.tag"]),
    rule("#000004", ["string", "punctuation.definition.string", "string.quoted", "string.unquoted.heredoc"]),
    rule("#000006", ["comment", "punctuation.definition.comment", "keyword.operator.shebang", "comment.line.shebang"]),
  ],
}

let ready: ReturnType<typeof createHighlighterCore> | undefined
const highlighter = () =>
  (ready ??= createHighlighterCore({
    themes: [theme],
    langs: [
      import("shiki/langs/elixir.mjs"),
      import("shiki/langs/ruby.mjs"),
      import("shiki/langs/typescript.mjs"),
      import("shiki/langs/tsx.mjs"),
      import("shiki/langs/javascript.mjs"),
      import("shiki/langs/python.mjs"),
      import("shiki/langs/rust.mjs"),
      import("shiki/langs/bash.mjs"),
      import("shiki/langs/viml.mjs"),
      import("shiki/langs/lua.mjs"),
      import("shiki/langs/applescript.mjs"),
      import("shiki/langs/sql.mjs"),
      import("shiki/langs/graphql.mjs"),
      import("shiki/langs/json.mjs"),
      import("shiki/langs/yaml.mjs"),
      import("shiki/langs/html.mjs"),
      import("shiki/langs/css.mjs"),
      import("shiki/langs/diff.mjs"),
    ],
    engine: createJavaScriptRegexEngine({ forgiving: true }),
  }))

export type Piece = { text: string; kind?: string }

/** The code as lines of pieces, each with the class that colours it. */
export async function highlight(code: string, language: string): Promise<Piece[][]> {
  if (language === "console") {
    // Only the prompt and the command's name stand out in a terminal.
    return code.split("\n").map((line) => {
      const [, prompt, command, rest] = line.match(/^(\$)(\s*\S+)?(.*)$/) ?? []
      return prompt
        ? [{ text: prompt, kind: "p" }, { text: command ?? "", kind: "f" }, { text: rest }]
        : [{ text: line }]
    })
  }
  const shiki = await highlighter()
  if (language === "text" || !shiki.getLoadedLanguages().includes(language))
    return code.split("\n").map((text) => [{ text }])

  return shiki
    .codeToTokensBase(code, { lang: language, theme: "ink" })
    .map((line) => line.map(({ content, color }) => ({ text: content, kind: classes[color as Colour] })))
}

/** "3, 5-7" becomes the set of 3, 5, 6 and 7. */
export function lineNumbers(ranges?: string | null) {
  const lines = new Set<number>()
  for (const part of (ranges ?? "").split(",")) {
    const [from, to = from] = part.split("-").map((n) => parseInt(n, 10))
    for (let n = from; n <= Math.min(to, from + 2000); n++) lines.add(n)
  }
  return lines
}
