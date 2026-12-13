import type { Metadata } from "next"
import { getInteractions, getPosts, getProfile, getProjects, getShots } from "@/lib/content"
import { getDict, pick } from "@/i18n"
import { pageMetadata } from "@/lib/seo"
import { imageSize } from "@/lib/image-size"
import type { Locale, SectionKey } from "@/lib/routes"

export type Detail = "projects" | "shots" | "interactions" | "posts"

/** Tên và đoạn dẫn của một trang danh sách (dùng cho metadata và ảnh OG). */
export function listInfo(locale: Locale, section: SectionKey): { title: string; lead?: string } {
  const t = getDict(locale)
  if (section === "home") return { title: t.meta.title, lead: t.meta.description }
  const map: Partial<Record<SectionKey, { title: string; lead?: string }>> = {
    projects: t.projects,
    shots: t.shots,
    interactions: t.interactions,
    posts: t.posts,
    lab: t.lab,
    about: { title: t.about.title },
    cv: { title: t.cv.title, lead: t.cv.lead },
    contact: { title: t.contact.title, lead: t.contact.lead },
  }
  return map[section] ?? { title: t.meta.title }
}

export function listMeta(locale: Locale, section: SectionKey): Metadata {
  const t = getDict(locale)
  const m = listInfo(locale, section)
  if (section === "home") return { ...pageMetadata(locale, "home", { description: t.meta.description }), title: { absolute: t.meta.title } }
  return pageMetadata(locale, section, { title: m.title, description: m.lead })
}

/** Trang Giới thiệu: mô tả lấy từ hồ sơ (dòng giới thiệu + đoạn mở đầu), vì trang không có đoạn dẫn cố định. */
export async function aboutMeta(locale: Locale): Promise<Metadata> {
  const t = getDict(locale)
  const profile = await getProfile()
  const description = [pick(profile.headline, locale), pick(profile.intro, locale)].filter(Boolean).join(". ")
  return pageMetadata(locale, "about", { title: t.about.title, description })
}

export async function detailItems(locale: Locale, section: Detail) {
  switch (section) {
    case "projects":
      return (await getProjects(locale)).map((p) => ({ slug: p.slug, sample: p.sample, title: pick(p.title, locale)!, lead: pick(p.lead, locale), image: p.ogImage ?? p.cover, video: firstVideo(pick(p.body, locale)) }))
    case "shots":
      return (await getShots(locale)).map((s) => ({ slug: s.slug, sample: s.sample, title: pick(s.title, locale)!, lead: s.note ? pick(s.note, locale) : undefined, image: s.media[0].image }))
    case "interactions":
      return (await getInteractions(locale)).map((s) => ({ slug: s.slug, sample: s.sample, title: pick(s.title, locale)!, lead: pick(s.lead, locale), image: s.thumbnail }))
    case "posts":
      return (await getPosts(locale)).map((s) => ({ slug: s.slug, sample: s.sample, title: pick(s.title, locale)!, lead: pick(s.lead, locale), image: s.cover }))
  }
}

/** Video đầu tiên trong bài (thẻ <Video src="..." poster="...">), dùng cho og:video khi chia sẻ link. */
function firstVideo(body?: string) {
  const tag = body?.match(/<Video\b[^>]*>/)?.[0]
  const src = tag?.match(/\bsrc="([^"]+)"/)?.[1]
  const poster = tag?.match(/\bposter="([^"]+)"/)?.[1]
  return src && poster ? { src, poster } : undefined
}

export async function staticSlugs(locale: Locale, section: Detail) {
  const list = await detailItems(locale, section)
  return list.map((i) => ({ slug: i.slug }))
}

export async function detailMeta(locale: Locale, section: Detail, slug: string): Promise<Metadata> {
  const item = (await detailItems(locale, section)).find((i) => i.slug === slug)
  if (!item) return {}
  const other: Locale = locale === "vi" ? "en" : "vi"
  const hasOther = (await detailItems(other, section)).some((i) => i.slug === slug)
  const v = (item as { video?: { src: string; poster: string } }).video
  const video = v ? { url: v.src, ...(await imageSize(v.poster)) } : undefined
  const meta = pageMetadata(locale, section, { title: item.title, description: item.lead, slug, hasOther, video })
  // Nội dung mẫu (khách hư cấu): không cho Google index, kể cả khi đã bật ALLOW_INDEX=1.
  return item.sample ? { ...meta, robots: { index: false, follow: true } } : meta
}
