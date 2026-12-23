import { draftMode, headers } from "next/headers"
import { redirect } from "next/navigation"
import type { NextRequest } from "next/server"
import { getPayload } from "payload"

import config from "@payload-config"

/** Shows signed-in people a post as it is right now, drafts included. The CMS's preview button opens this. */
export async function GET(request: NextRequest) {
  const mode = await draftMode()
  if (request.nextUrl.searchParams.has("leave")) {
    mode.disable()
    redirect("/writing")
  }

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) return new Response("Sign in to the CMS first.", { status: 401 })

  const slug = request.nextUrl.searchParams.get("slug") ?? ""
  if (!/^[a-z0-9-]+$/.test(slug)) return new Response("Give the post an address first.", { status: 400 })
  mode.enable()
  redirect(`/writing/${slug}`)
}
