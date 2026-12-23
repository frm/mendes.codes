import type { Metadata, Viewport } from "next"
import localFont from "next/font/local"
import type { ReactNode } from "react"

import { Ink } from "@/components/Ink"
import { Nav } from "@/components/Nav"
import { ThemeDrop } from "@/components/ThemeDrop"
import { getGlobal } from "@/lib/content"
import { lookScript } from "@/lib/look"
import { site, siteUrl } from "@/lib/site"

import "@/styles/base.css"

const franklin = localFont({
  src: [
    { path: "../../fonts/libre-franklin-latin-wght-normal.woff2", style: "normal", weight: "100 900" },
    { path: "../../fonts/libre-franklin-latin-wght-italic.woff2", style: "italic", weight: "100 900" },
  ],
  variable: "--franklin",
})
const geistMono = localFont({
  src: "../../fonts/geist-mono-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--geist-mono",
  preload: false,
  adjustFontFallback: false,
})

export async function generateMetadata(): Promise<Metadata> {
  const { headline } = await getGlobal.home()
  return {
    metadataBase: new URL(siteUrl),
    title: { default: site.name, template: `%s · ${site.name}` },
    description: headline,
    authors: [{ name: site.name, url: siteUrl }],
    alternates: { types: { "application/rss+xml": "/feed.xml" } },
    openGraph: { siteName: site.name, type: "website", locale: "en_GB" },
    twitter: { card: "summary_large_image", creator: "@frmworks" },
  }
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f6f4" },
    { media: "(prefers-color-scheme: dark)", color: "#090909" },
  ],
}

export default async function Layout({ children }: { children: ReactNode }) {
  const look = await getGlobal.look()
  return (
    // The script below sets the theme and accent on <html> before React arrives.
    <html
      lang="en"
      data-ac={look.accent}
      className={`${franklin.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: lookScript(look) }} />
      </head>
      <body>
        <Ink />
        <Nav />
        <main>{children}</main>
        <ThemeDrop />
      </body>
    </html>
  )
}
