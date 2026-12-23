import type { CollectionConfig } from "payload"

import { signedIn } from "@/lib/access"

export const Users: CollectionConfig = {
  slug: "users",
  auth: { maxLoginAttempts: 5, lockTime: 10 * 60 * 1000 },
  admin: { useAsTitle: "email", group: "Settings" },
  access: { read: signedIn, create: signedIn, update: signedIn, delete: signedIn },
  fields: [],
}
