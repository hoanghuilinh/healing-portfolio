import type { Metadata } from "next"
import { getDict } from "@/i18n"
import { href, type Locale, type SectionKey } from "@/lib/routes"
import { SITE_URL } from "@/lib/site"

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

/** Metadata cho một trang: tiêu đề, mô tả, canonical và bản ngôn ngữ kia. */
export function pageMetadata(
  locale: Locale,
  section: SectionKey,
  opts: { title?: string; description?: string; slug?: string; image?: string; hasOther?: boolean } = {},
): Metadata {
  const path = href(locale, section, opts.slug)
  const other: Locale = locale === "vi" ? "en" : "vi"
  const languages: Record<string, string> = { [locale]: path }
  if (opts.hasOther !== false) languages[other] = href(other, section, opts.slug)
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: path, languages },
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: path,
      images: opts.image ? [{ url: opts.image }] : undefined,
    },
  }
}
