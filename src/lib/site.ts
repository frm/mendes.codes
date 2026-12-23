/** Netlify sets URL to the site's main address. */
export const siteUrl = (process.env.SITE_URL ?? process.env.URL ?? "http://localhost:3000").replace(/\/$/, "")

export const site = {
  name: "Fernando Mendes",
  email: "fernando@mendes.codes",
  github: "https://github.com/frm",
  x: "https://x.com/frmworks",
}
