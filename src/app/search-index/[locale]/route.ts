import { getLab } from "@/lib/content"
import { getDict, pick } from "@/i18n"
import { href, LOCALES, type Locale, type SectionKey } from "@/lib/routes"
import { detailItems, type Detail } from "@/components/pages/meta"

export type SearchItem = { group: string; title: string; href: string; hint?: string; external?: boolean }

const PAGES: SectionKey[] = ["home", "projects", "shots", "interactions", "posts", "lab", "about", "cv", "contact"]
const DETAILS: Detail[] = ["projects", "shots", "interactions", "posts"]

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

/** Chỉ mục tìm kiếm cho hộp ⌘K, tạo sẵn lúc build, hộp tìm tải khi mở lần đầu. */
export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: l } = await params
  if (!(LOCALES as readonly string[]).includes(l)) return new Response(null, { status: 404 })
  const locale = l as Locale
  const t = getDict(locale)
  const items: SearchItem[] = PAGES.map((s) => ({ group: t.search.pages, title: t.nav[s], href: href(locale, s) }))
  for (const s of DETAILS) {
    for (const i of await detailItems(locale, s)) items.push({ group: t.nav[s], title: i.title, href: href(locale, s, i.slug), hint: i.lead })
  }
  for (const x of await getLab()) {
    items.push({ group: t.nav.lab, title: x.name, href: x.url, hint: pick(x.tagline, locale), external: true })
  }
  return Response.json(items)
}
