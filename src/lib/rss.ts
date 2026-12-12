import { getPosts } from "@/lib/content"
import { getDict, pick } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { SITE_URL } from "@/lib/site"

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

/** Đường dẫn RSS của Bài viết theo ngôn ngữ. */
export const rssPath = (locale: Locale) => `${href(locale, "posts")}/rss.xml`

/** RSS 2.0 của Bài viết, tạo lúc build. */
export async function rssResponse(locale: Locale) {
  const t = getDict(locale)
  // Bỏ bài mẫu, giống sitemap: người theo dõi RSS chỉ nhận bài thật.
  const posts = (await getPosts(locale)).filter((p) => !p.sample)
  const url = (p: string) => new URL(p, SITE_URL).toString()
  const items = posts
    .map((p) => {
      const link = url(href(locale, "posts", p.slug))
      return `    <item>
      <title>${esc(pick(p.title, locale)!)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <description>${esc(pick(p.lead, locale) ?? "")}</description>
      <pubDate>${new Date(`${p.date}T00:00:00Z`).toUTCString()}</pubDate>
    </item>`
    })
    .join("\n")
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`${t.posts.title} · ${t.meta.title}`)}</title>
    <link>${url(href(locale, "posts"))}</link>
    <description>${esc(t.posts.lead)}</description>
    <language>${locale === "vi" ? "vi" : "en"}</language>
    <atom:link href="${url(rssPath(locale))}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
