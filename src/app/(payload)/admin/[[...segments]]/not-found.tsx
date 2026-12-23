import type { Metadata } from "next"

import config from "@payload-config"
import { generatePageMetadata, NotFoundPage } from "@payloadcms/next/views"

import { importMap } from "../importMap.js"

type Args = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] }>
}

export const generateMetadata = ({ params, searchParams }: Args): Promise<Metadata> =>
  generatePageMetadata({ config, params, searchParams })

export default function Page({ params, searchParams }: Args) {
  return NotFoundPage({ config, params, searchParams, importMap })
}
