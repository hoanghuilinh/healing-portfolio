import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

/** Nội dung đang là bản mẫu: chặn bot tới khi đặt ALLOW_INDEX=1. */
export default function robots(): MetadataRoute.Robots {
  const allow = process.env.ALLOW_INDEX === "1"
  return {
    rules: allow ? { userAgent: "*", allow: "/", disallow: ["/keystatic", "/api/"] } : { userAgent: "*", disallow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
