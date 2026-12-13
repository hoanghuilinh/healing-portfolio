import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getPosts, getProjects, headings, readingTime } from "@/lib/content"
import { formatDate, getDict, pick } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { CONTAINER, COVER_QUALITY } from "@/lib/site"
import { MDX } from "@/components/mdx/MDX"
import { Chip, SampleBadge } from "@/components/PageHeader"
import { ArrowLeftIcon } from "@healing-icons/react"
import { ContactCta } from "@/components/pages/HomePage"
import { PostRow, ProjectCard } from "@/components/cards"

export async function PostDetail({ locale, slug }: { locale: Locale; slug: string }) {
  const t = getDict(locale)
  const posts = await getPosts(locale)
  const p = posts.find((x) => x.slug === slug)
  if (!p) notFound()
  // Đọc tiếp: tối đa 2 bài chung nhiều tag nhất (mới hơn đứng trước khi bằng nhau), rồi dự án bài nhắc tới.
  const shared = (x: (typeof posts)[number]) => x.tags.filter((tag) => p.tags.includes(tag)).length
  const more = posts
    .filter((x) => x.slug !== p.slug && shared(x) > 0)
    .sort((a, b) => shared(b) - shared(a) || b.date.localeCompare(a.date))
    .slice(0, 2)
  const projects = (await getProjects(locale)).filter((x) => p.projects.includes(x.slug))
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
      <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">{pick(p.title, locale)}</h1>
      <p className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground">{pick(p.lead, locale)}</p>
      {p.cover && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-lg bg-muted">
          <Image src={p.cover} alt={pick(p.coverAlt, locale) ?? ""} fill preload fetchPriority="high" quality={COVER_QUALITY} sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
        </div>
      )}
      {toc.length > 2 && (
        <nav aria-label={t.ui.onThisPage} className="mt-8 rounded-lg bg-muted p-4">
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
      {more.length > 0 && (
        <section aria-labelledby="keep-reading" className="mt-16">
          <h2 id="keep-reading" className="text-xl font-semibold tracking-tight">
            {t.posts.keepReading}
          </h2>
          <div className="mt-3 divide-y divide-border">
            {more.map((x) => (
              <PostRow key={x.slug} p={x} locale={locale} minutes={readingTime(pick(x.body, locale))} />
            ))}
          </div>
        </section>
      )}
      {projects.length > 0 && (
        <section aria-labelledby="related-project" className="mt-12">
          <h2 id="related-project" className="text-xl font-semibold tracking-tight">
            {t.posts.relatedProject}
          </h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            {projects.map((x) => (
              <ProjectCard key={x.slug} p={x} locale={locale} />
            ))}
          </div>
        </section>
      )}
      <div className="mt-16">
        <ContactCta locale={locale} />
      </div>
    </article>
  )
}
