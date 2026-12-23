import { revalidatePath } from "next/cache"
import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
  PayloadRequest,
} from "payload"

/** Pages are built ahead of time. When something changes in the CMS, rebuild them all; there are few. */
function refresh(req: PayloadRequest) {
  if (!req.context.skipRefresh) revalidatePath("/", "layout")
}

export const refreshAfterChange: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
  // Saving a draft of something nobody can see changes nothing on the site.
  const wasOrIsLive = !("_status" in doc) || doc._status === "published" || previousDoc?._status === "published"
  if (wasOrIsLive) refresh(req)
  return doc
}

export const refreshAfterDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  refresh(req)
  return doc
}

export const refreshAfterGlobal: GlobalAfterChangeHook = ({ doc, req }) => {
  refresh(req)
  return doc
}
