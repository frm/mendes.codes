import type { Access } from "payload"

export const signedIn: Access = ({ req }) => Boolean(req.user)

/** Drafts are for signed-in people only. */
export const publishedOrSignedIn: Access = ({ req }) => (req.user ? true : { _status: { equals: "published" } })
