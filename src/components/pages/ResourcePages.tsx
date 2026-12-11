import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getResources } from "@/lib/content"
import { formatDate, getDict, pick } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { CONTAINER, CONTAINER_WIDE } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { MDX } from "@/components/mdx/MDX"
import { FilterGrid } from "@/components/FilterGrid"
import { Chip, PageHeader, SampleBadge } from "@/components/PageHeader"
import { ResourceCard } from "@/components/cards"
import { ArrowLeftIcon, DownloadIcon, ExternalLinkIcon } from "@healing-icons/react"

export async function ResourcesPage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const items = await getResources(locale)
  const types = [...new Set(items.map((r) => r.type))]
  return (
    <div className={`${CONTAINER_WIDE} pb-8`}>
      <PageHeader title={t.resources.title} lead={t.resources.lead} />
      <FilterGrid
        label={t.resources.title}
        allLabel={t.ui.all}
        options={types.map((v) => ({ value: v, label: t.enums.resourceType[v] }))}
        cats={items.map((r) => [r.type])}
        className="sm:grid-cols-2 lg:grid-cols-3"
      >
        {items.map((r) => (
          <ResourceCard key={r.slug} r={r} locale={locale} />
        ))}
      </FilterGrid>
    </div>
  )
}

export async function ResourceDetail({ locale, slug }: { locale: Locale; slug: string }) {
  const t = getDict(locale)
  const r = (await getResources(locale)).find((x) => x.slug === slug)
  if (!r) notFound()
  const body = pick(r.body, locale)
  return (
    <article className="pb-8">
      <div className={`${CONTAINER} pt-8 sm:pt-12`}>
        <Link href={href(locale, "resources")} className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon size={16} />
          {t.resources.title}
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{t.enums.resourceType[r.type]}</span>
          <span aria-hidden>·</span>
          <time dateTime={r.date}>{formatDate(r.date, locale)}</time>
          {r.sample && <SampleBadge locale={locale} />}
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance">{pick(r.title, locale)}</h1>
        <p className="mt-3 leading-relaxed text-pretty text-muted-foreground">{pick(r.lead, locale)}</p>
      </div>
      <div className={`${CONTAINER_WIDE} mt-8`}>
        <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] border border-border bg-muted">
          <Image src={r.cover} alt={pick(r.coverAlt, locale)!} fill priority sizes="(min-width: 1280px) 1088px, 100vw" className="object-cover" />
        </div>
      </div>
      <div className={`${CONTAINER} mt-8 flex flex-col gap-8`}>
        <section aria-labelledby="dl" className="rounded-2xl border border-border">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
            <h2 id="dl" className="font-semibold">
              {t.resources.download}
            </h2>
            <span className="text-xs text-muted-foreground">
              {t.resources.license}: {t.enums.license[r.license]}
            </span>
          </div>
          <ul>
            {r.downloads.map((d) => (
              <li key={d.label.vi} className="flex items-center gap-3 border-b border-border px-4 py-3 last:border-b-0">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{pick(d.label, locale)}</p>
                  <p className="text-xs text-muted-foreground">
                    {d.format} · {d.size}
                  </p>
                </div>
                <Button asChild size="sm" variant={d.file ? "default" : "outline"} className="rounded-full">
                  {d.file ? (
                    <a href={d.file} download>
                      <DownloadIcon size={16} />
                      {t.resources.download}
                    </a>
                  ) : (
                    <a href={d.url} target="_blank" rel="noopener noreferrer">
                      <ExternalLinkIcon size={16} />
                      {t.resources.open}
                    </a>
                  )}
                </Button>
              </li>
            ))}
          </ul>
        </section>
        {r.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {r.tags.map((tag) => (
              <Chip key={tag}>#{tag}</Chip>
            ))}
          </div>
        )}
        {body && <MDX source={body} />}
      </div>
    </article>
  )
}
