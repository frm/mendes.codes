import { withPayload } from "@payloadcms/next/withPayload"
import type { NextConfig } from "next"

const config: NextConfig = {
  poweredByHeader: false,
  // The toys drive their own markup, so mounting them twice in development helps nobody.
  reactStrictMode: false,
  // The link preview images read these when a new post goes out.
  outputFileTracingIncludes: { "/writing/[slug]/opengraph-image": ["./src/fonts/*.woff", "./src/lib/ink-still.jpg"] },
  async redirects() {
    return [
      // Addresses from the old site and the old Svbtle blog keep working.
      { source: "/blog", destination: "/writing", permanent: true },
      { source: "/blog/:slug", destination: "/writing/:slug", permanent: true },
      {
        source: "/",
        has: [{ type: "host", value: "blog.mendes.codes" }],
        destination: "https://mendes.codes/writing",
        permanent: true,
      },
      {
        source: "/:slug((?!writing|admin|api|_next).*)",
        has: [{ type: "host", value: "blog.mendes.codes" }],
        destination: "https://mendes.codes/writing/:slug",
        permanent: true,
      },
    ]
  },
}

export default withPayload(config)
