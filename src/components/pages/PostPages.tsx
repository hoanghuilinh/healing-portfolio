import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getPosts, headings, readingTime } from "@/lib/content"
import { formatDate, getDict, pick } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { CONTAINER, COVER_QUALITY } from "@/lib/site"
import { MDX } from "@/components/mdx/MDX"
import { FilterGrid } from "@/components/FilterGrid"
import { Chip, PageHeader, SampleBadge } from "@/components/PageHeader"
import { PostRow } from "@/components/cards"
import { ArrowLeftIcon, BellPlusIcon } from "@healing-icons/react"
import { rssPath } from "@/lib/rss"
import { ContactCta } from "@/components/pages/HomePage"

export async function PostsPage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const posts = await getPosts(locale)
  const cats = [...new Set(posts.map((p) => p.category))]
  return (
    <div className={`${CONTAINER} pb-8`}>
      <PageHeader title={t.posts.title} lead={t.posts.lead}>
        {/* Bộ Healing Icons chưa có icon RSS: dùng chuông có dấu cộng (theo dõi). */}
        <a
          href={rssPath(locale)}
          type="application/rss+xml"
          className="inline-flex w-fit items-center gap-1.5 rounded-md text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BellPlusIcon size={16} aria-hidden />
          {t.posts.rss}
        </a>
      </PageHeader>
      {posts.length === 0 ? (
        <p className="text-muted-foreground">{t.ui.empty}</p>
      ) : (
        <FilterGrid
          label={t.posts.filter}
          allLabel={t.ui.all}
          options={cats.map((v) => ({ value: v, label: t.enums.postCategory[v] }))}
          cats={posts.map((p) => [p.category])}
          unit={t.posts.unit}
          className="gap-0"
        >
          {posts.map((p) => (
            <PostRow key={p.slug} p={p} locale={locale} minutes={readingTime(pick(p.body, locale))} />
          ))}
        </FilterGrid>
      )}
    </div>
  )
}

export async function PostDetail({ locale, slug }: { locale: Locale; slug: string }) {
  const t = getDict(locale)
  const p = (await getPosts(locale)).find((x) => x.slug === slug)
  if (!p) notFound()
  const body = pick(p.body, locale) ?? ""
  const toc = headings(body)
  return (
    <article className={`${CONTAINER} pt-8 pb-8 sm:pt-12`}>
      <Link href={href(locale, "posts")} className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon size={16} />
        {t.posts.title}
      </Link>
      <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>{t.enums.postCategory[p.category]}</span>
        <span aria-hidden>·</span>
        <time dateTime={p.date}>{formatDate(p.date, locale)}</time>
        <span aria-hidden>·</span>
        <span>
          {readingTime(body)} {t.ui.minRead}
        </span>
        {p.sample && <SampleBadge locale={locale} />}
      </div>
      <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-[2.5rem]">{pick(p.title, locale)}</h1>
      <p className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground">{pick(p.lead, locale)}</p>
      {p.cover && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-block bg-muted">
          <Image src={p.cover} alt={pick(p.coverAlt, locale) ?? ""} fill preload fetchPriority="high" quality={COVER_QUALITY} sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
        </div>
      )}
      {toc.length > 2 && (
        <nav aria-label={t.ui.onThisPage} className="mt-8 rounded-block bg-muted p-4">
          <p className="text-xs font-medium text-muted-foreground">{t.ui.onThisPage}</p>
          <ol className="mt-2 flex flex-col gap-1.5 text-sm">
            {toc.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`} className="underline-offset-4 hover:underline">
                  {h.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <MDX source={body} className="mt-10" />
      {p.tags.length > 0 && (
        <div className="mt-10 flex flex-wrap gap-2">
          {p.tags.map((tag) => (
            <Chip key={tag}>#{tag}</Chip>
          ))}
        </div>
      )}
      <div className="mt-16">
        <ContactCta locale={locale} />
      </div>
    </article>
  )
}
