import { notFound } from "next/navigation"

/** Any address nothing else answers gets the site's own "not found" page. */
export default function Missing() {
  notFound()
}
