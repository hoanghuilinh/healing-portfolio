import Link from "next/link"
import { getDict } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { CONTAINER } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { ArrowLeftIcon, CompassIcon } from "@healing-icons/react"
import { NotFoundSuggest } from "@/components/pages/NotFoundSuggest"
import { getInteractions, getPosts, getProjects, getShots } from "@/lib/content"
import type { SuggestItem } from "@/lib/suggest"

/** Trang có thật (đã xuất bản) để gợi ý khi gõ sai đường dẫn. */
async function suggestItems(locale: Locale): Promise<SuggestItem[]> {
  const [projects, shots, interactions, posts] = await Promise.all([
    getProjects(locale),
    getShots(locale),
    getInteractions(locale),
    getPosts(locale),
  ])
  const pick = (t: { vi: string; en?: string }) => (locale === "en" && t.en) || t.vi
  const map = (section: "projects" | "shots" | "interactions" | "posts", list: { slug: string; title: { vi: string; en?: string } }[]) =>
    list.map((e) => ({ section, slug: e.slug, title: pick(e.title), href: href(locale, section, e.slug) }))
  return [...map("projects", projects), ...map("shots", shots), ...map("interactions", interactions), ...map("posts", posts)]
}

export async function NotFoundView({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const items = await suggestItems(locale)
  return (
    <div className={`${CONTAINER} flex min-h-[60dvh] items-center py-16`}>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CompassIcon size={24} />
          </EmptyMedia>
          <EmptyTitle>
            <h1 className="text-2xl font-semibold tracking-tight">
              <span className="sr-only">404. </span>
              {t.notFound.title}
            </h1>
          </EmptyTitle>
          <EmptyDescription>{t.notFound.text}</EmptyDescription>
        </EmptyHeader>
        <NotFoundSuggest items={items} label={t.notFound.suggest} />
        <EmptyContent>
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild className="rounded-full">
              <Link href={href(locale, "home")}>
                <ArrowLeftIcon size={16} />
                {t.notFound.home}
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href={href(locale, "projects")}>{t.nav.projects}</Link>
            </Button>
          </div>
        </EmptyContent>
      </Empty>
    </div>
  )
}
