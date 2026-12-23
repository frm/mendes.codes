"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { site } from "@/lib/site"

const pages = [
  ["/writing", "Writing"],
  ["/talks", "Talks"],
  ["/about", "About"],
]

export function Nav() {
  const path = usePathname()
  return (
    <nav aria-label="Main">
      <Link href="/">{site.name}</Link>
      <div>
        {pages.map(([href, label]) => (
          <Link key={href} href={href} aria-current={path === href || path.startsWith(`${href}/`) ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}
