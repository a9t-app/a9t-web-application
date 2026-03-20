import type { MetadataRoute } from "next"

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://a9t.io"

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/room/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  }
}
