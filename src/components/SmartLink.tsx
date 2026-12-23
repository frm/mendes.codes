import Link from "next/link"
import type { ComponentProps } from "react"

/** Pages of this site change without a reload, so the ink keeps flowing. Everything else opens in a new tab. */
export function SmartLink({ href, ...props }: ComponentProps<"a"> & { href: string }) {
  if (/^\/(?!\/)/.test(href)) return <Link href={href} {...props} />
  if (/^https?:/.test(href)) return <a href={href} target="_blank" rel="noopener" {...props} />
  if (/^(mailto:|tel:|#)/.test(href)) return <a href={href} {...props} />
  return <span {...(props as ComponentProps<"span">)} />
}
