import type { Metadata } from "next"
import { getInteractions, getPosts, getProjects, getResources, getShots } from "@/lib/content"
import { getDict, pick } from "@/i18n"
import { pageMetadata } from "@/lib/seo"
import type { Locale, SectionKey } from "@/lib/routes"

type Detail = "projects" | "shots" | "interactions" | "posts" | "resources"

export function listMeta(locale: Locale, section: SectionKey): Metadata {
  const t = getDict(locale)
  const map: Partial<Record<SectionKey, { title: string; lead?: string }>> = {
    projects: t.projects,
    shots: t.shots,
    interactions: t.interactions,
    posts: t.posts,
    resources: t.resources,
    lab: t.lab,
    about: { title: t.about.title },
    cv: { title: t.cv.title, lead: t.cv.lead },
    contact: { title: t.contact.title, lead: t.contact.lead },
  }
  const m = map[section]
  if (section === "home") return { ...pageMetadata(locale, "home", { description: t.meta.description }), title: { absolute: t.meta.title } }
  return pageMetadata(locale, section, { title: m?.title, description: m?.lead })
}

async function items(locale: Locale, section: Detail) {
  switch (section) {
    case "projects":
      return (await getProjects(locale)).map((p) => ({ slug: p.slug, title: pick(p.title, locale)!, lead: pick(p.lead, locale), image: p.cover }))
    case "shots":
      return (await getShots(locale)).map((s) => ({ slug: s.slug, title: pick(s.title, locale)!, lead: s.note ? pick(s.note, locale) : undefined, image: s.media[0].image }))
    case "interactions":
      return (await getInteractions(locale)).map((s) => ({ slug: s.slug, title: pick(s.title, locale)!, lead: pick(s.lead, locale), image: s.thumbnail }))
    case "posts":
      return (await getPosts(locale)).map((s) => ({ slug: s.slug, title: pick(s.title, locale)!, lead: pick(s.lead, locale), image: s.cover }))
    case "resources":
      return (await getResources(locale)).map((s) => ({ slug: s.slug, title: pick(s.title, locale)!, lead: pick(s.lead, locale), image: s.cover }))
  }
}

export async function staticSlugs(locale: Locale, section: Detail) {
  const list = await items(locale, section)
  return list.map((i) => ({ slug: i.slug }))
}

export async function detailMeta(locale: Locale, section: Detail, slug: string): Promise<Metadata> {
  const item = (await items(locale, section)).find((i) => i.slug === slug)
  if (!item) return {}
  const other: Locale = locale === "vi" ? "en" : "vi"
  const hasOther = (await items(other, section)).some((i) => i.slug === slug)
  return pageMetadata(locale, section, { title: item.title, description: item.lead, slug, image: item.image, hasOther })
}
