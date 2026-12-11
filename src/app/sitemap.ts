import type { MetadataRoute } from "next"
import { getInteractions, getPosts, getProjects, getShots } from "@/lib/content"
import { href, LOCALES, SECTIONS, type Locale, type SectionKey } from "@/lib/routes"
import { SITE_URL } from "@/lib/site"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const out: MetadataRoute.Sitemap = []
  const add = (section: SectionKey, slug: string | undefined, locales: Locale[], lastModified?: string) => {
    for (const l of locales) {
      out.push({
        url: SITE_URL + href(l, section, slug),
        ...(lastModified && { lastModified }),
        alternates: { languages: Object.fromEntries(locales.map((x) => [x, SITE_URL + href(x, section, slug)])) },
      })
    }
  }
  for (const key of Object.keys(SECTIONS) as SectionKey[]) add(key, undefined, [...LOCALES])
  const loaders = { projects: getProjects, shots: getShots, interactions: getInteractions, posts: getPosts } as const
  type Item = { slug: string; sample?: boolean; date?: string; updated?: string }
  for (const [section, load] of Object.entries(loaders) as [SectionKey, (l: Locale) => Promise<Item[]>][]) {
    const [vi, en] = await Promise.all([load("vi"), load("en")])
    const enSlugs = new Set(en.map((e) => e.slug))
    // Nội dung mẫu (khách hư cấu) không đưa lên Google; Nháp và bài EN chưa dịch đã bị loại ở loader.
    for (const item of vi.filter((i) => !i.sample))
      add(section, item.slug, enSlugs.has(item.slug) ? ["vi", "en"] : ["vi"], item.updated ?? item.date)
  }
  return out
}
