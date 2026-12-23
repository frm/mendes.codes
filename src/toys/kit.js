/* Small helpers the toys share. */

/** The site's code font, as a canvas can use it. */
export const mono = () => getComputedStyle(document.documentElement).getPropertyValue("--mono") || "monospace"

/** Call `fn` whenever the theme or accent changes, until the reader leaves the page. */
export function watchTheme(fn, signal) {
  const o = new MutationObserver(fn)
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-ac"] })
  signal.addEventListener("abort", () => o.disconnect())
}
