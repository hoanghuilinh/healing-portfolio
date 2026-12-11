import Link from "next/link"
import { notFound } from "next/navigation"
import { getInteractions } from "@/lib/content"
import { formatDate, getDict, pick } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { CONTAINER, CONTAINER_WIDE } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { MDX } from "@/components/mdx/MDX"
import { Chip, PageHeader, SampleBadge } from "@/components/PageHeader"
import { InteractionCard } from "@/components/cards"
import { ArrowLeftIcon, CodeIcon } from "@healing-icons/react"
import { Demo } from "@/interactions"

export async function InteractionsPage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const items = await getInteractions(locale)
  return (
    <div className={`${CONTAINER_WIDE} pb-8`}>
      <PageHeader title={t.interactions.title} lead={t.interactions.lead} />
      <h2 className="sr-only">{t.interactions.title}</h2>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it) => (
          <li key={it.slug} className="[&>*]:h-full">
            <InteractionCard it={it} locale={locale} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export async function InteractionDetail({ locale, slug }: { locale: Locale; slug: string }) {
  const t = getDict(locale)
  const it = (await getInteractions(locale)).find((x) => x.slug === slug)
  if (!it) notFound()
  const body = pick(it.body, locale)
  return (
    <article className="pb-8">
      <div className={`${CONTAINER} pt-8 sm:pt-12`}>
        <Link href={href(locale, "interactions")} className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeftIcon size={16} />
          {t.interactions.title}
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <time dateTime={it.date}>{formatDate(it.date, locale)}</time>
          {it.sample && <SampleBadge locale={locale} />}
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance">{pick(it.title, locale)}</h1>
        <p className="mt-3 leading-relaxed text-pretty text-muted-foreground">{pick(it.lead, locale)}</p>
      </div>
      <div className={`${CONTAINER_WIDE} mt-8`}>
        <section aria-label={t.interactions.demo} className="flex min-h-80 items-center justify-center rounded-block border border-border bg-muted p-6 sm:p-12">
          <Demo name={it.demo} />
        </section>
        <p className="mt-3 hidden text-center text-xs text-muted-foreground motion-reduce:block">{t.interactions.reduced}</p>
      </div>
      <div className={`${CONTAINER} mt-6 flex flex-col gap-8`}>
        <div className="flex flex-wrap items-center gap-2">
          {it.tech.map((x) => (
            <Chip key={x} className="tabular-nums">
              {x}
            </Chip>
          ))}
          {it.sourceUrl && (
            <Button asChild variant="outline" size="sm" className="ml-auto rounded-full">
              <a href={it.sourceUrl} target="_blank" rel="noopener noreferrer">
                <CodeIcon size={16} />
                {t.interactions.source}
              </a>
            </Button>
          )}
        </div>
        {body && <MDX source={body} />}
      </div>
    </article>
  )
}
