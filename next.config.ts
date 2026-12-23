import { withPayload } from "@payloadcms/next/withPayload"
import type { NextConfig } from "next"

const config: NextConfig = {
  poweredByHeader: false,
  // The toys drive their own markup, so mounting them twice in development helps nobody.
  reactStrictMode: false,
  // Where the talks lived on the old site. Google still knows the address.
  redirects: async () => [{ source: "/speaking", destination: "/talks", permanent: true }],
  // The link preview images read these when a new post goes out.
  outputFileTracingIncludes: { "/blog/[slug]/opengraph-image": ["./src/fonts/*.woff", "./src/lib/ink-still.jpg"] },
}

export default withPayload(config)
