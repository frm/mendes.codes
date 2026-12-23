const https = (host?: string) => (host ? `https://${host}` : undefined)

/** Vercel knows the site's main address: mendes.codes, once that domain is connected. */
export const siteUrl = (
  process.env.SITE_URL ??
  https(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
  "http://localhost:3000"
).replace(/\/$/, "")

/** Every address this copy of the site answers at. */
export const addresses = [siteUrl, https(process.env.VERCEL_URL), https(process.env.VERCEL_BRANCH_URL)].filter(
  (url) => url !== undefined,
)

export const site = {
  name: "Fernando Mendes",
  email: "fernando@mendes.codes",
  github: "https://github.com/frm",
  x: "https://x.com/frmworks",
}
