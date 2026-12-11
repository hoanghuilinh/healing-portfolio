import type { Metadata } from "next"
import { getDict } from "@/i18n"
import { href, type Locale, type SectionKey } from "@/lib/routes"
import { SITE_URL } from "@/lib/site"
import { rssPath } from "@/lib/rss"

export function siteMetadata(locale: Locale): Metadata {
  const t = getDict(locale)
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: `%s · ${t.meta.siteName}` },
    description: t.meta.description,
    applicationName: t.meta.siteName,
    openGraph: { siteName: t.meta.siteName, locale: locale === "vi" ? "vi_VN" : "en_US", type: "website" },
    // Nội dung đang là bản mẫu: chặn index tới khi thay nội dung thật.
    robots: process.env.ALLOW_INDEX === "1" ? undefined : { index: false, follow: false },
  }
}

export function ogPath(locale: Locale, section: SectionKey, slug?: string) {
  return `/og/${locale}/${section}/${slug ?? "index"}`
}

/** Metadata cho một trang: tiêu đề, mô tả, canonical và bản ngôn ngữ kia. */
export function pageMetadata(
  locale: Locale,
  section: SectionKey,
  opts: { title?: string; description?: string; slug?: string; hasOther?: boolean; video?: { url: string; width: number; height: number } } = {},
): Metadata {
  const path = href(locale, section, opts.slug)
  const other: Locale = locale === "vi" ? "en" : "vi"
  const languages: Record<string, string> = { [locale]: path }
  if (opts.hasOther !== false) languages[other] = href(other, section, opts.slug)
  return {
    title: opts.title,
    description: opts.description,
    alternates: {
      canonical: path,
      languages,
      // Báo trình đọc RSS có nguồn Bài viết (mọi trang, để tự phát hiện).
      types: { "application/rss+xml": [{ url: rssPath(locale), title: getDict(locale).posts.title }] },
    },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: path,
      // Ảnh OG vẽ sẵn lúc build cho mọi trang (src/app/og/...).
      images: [{ url: ogPath(locale, section, opts.slug), width: 1200, height: 630, alt: opts.title ?? "" }],
      // Video ngắn trong bài (nếu có): vài nền tảng phát ngay trong bản xem trước link.
      ...(opts.video && { videos: [{ ...opts.video, url: new URL(opts.video.url, SITE_URL).href, type: "video/mp4" }] }),
    },
    twitter: { card: "summary_large_image" },
  }
}
