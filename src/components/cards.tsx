import Image from "next/image"
import Link from "next/link"
import type { Entry } from "@/lib/content"
import type { Interaction, LabItem, Post, Project, Resource, Shot } from "@/lib/schema"
import { formatDate, formatMonth, getDict, pick } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { cn } from "@/lib/utils"
import { ArrowRightIcon, ArrowUpRightIcon, LockIcon } from "@healing-icons/react"
import { Chip } from "@/components/PageHeader"

const CARD = "group flex flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground transition-[translate,box-shadow] outline-none hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"

export function clientName(p: Project, locale: Locale) {
  return p.confidentiality === "anonymized" && p.clientAlias ? pick(p.clientAlias, locale)! : p.client
}

export function ProjectCard({ p, locale, priority, large }: { p: Entry<Project>; locale: Locale; priority?: boolean; large?: boolean }) {
  const t = getDict(locale)
  return (
    <Link href={href(locale, "projects", p.slug)} className={CARD}>
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <Image
          src={p.cover}
          alt={pick(p.coverAlt, locale)!}
          fill
          priority={priority}
          sizes={large ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">{clientName(p, locale)}</span>
          {p.confidentiality === "anonymized" && (
            <Chip className="py-0">
              <LockIcon size={12} /> {t.ui.nda}
            </Chip>
          )}
          <span aria-hidden>·</span>
          <span>{t.enums.industry[p.industry]}</span>
        </div>
        <h3 className="text-lg font-semibold tracking-tight text-balance">{pick(p.title, locale)}</h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{pick(p.lead, locale)}</p>
        {p.metrics.length > 0 && (
          <dl className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-3">
            {p.metrics.slice(0, 2).map((m) => (
              <div key={m.value} className="flex items-baseline gap-1.5">
                <dt className="sr-only">{pick(m.label, locale)}</dt>
                <dd className="font-semibold text-brand-foreground">{m.value}</dd>
                <dd className="text-xs text-muted-foreground">{pick(m.label, locale)}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Link>
  )
}

export function ShotCard({ s, locale }: { s: Entry<Shot>; locale: Locale }) {
  const t = getDict(locale)
  const m = s.media[0]
  return (
    <Link href={href(locale, "shots", s.slug)} className={cn(CARD, "bg-muted")}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image src={m.image} alt={pick(m.alt, locale)!} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
      </div>
      <div className="flex items-center justify-between gap-2 bg-card px-4 py-3">
        <span className="truncate text-sm font-medium">{pick(s.title, locale)}</span>
        <span className="shrink-0 text-xs text-muted-foreground">{t.enums.shotKind[s.kind]}</span>
      </div>
    </Link>
  )
}

export function InteractionCard({ it, locale }: { it: Entry<Interaction>; locale: Locale }) {
  return (
    <Link href={href(locale, "interactions", it.slug)} className={CARD}>
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <Image src={it.thumbnail} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-semibold tracking-tight">{pick(it.title, locale)}</h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{pick(it.lead, locale)}</p>
        <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
          {it.tech.map((x) => (
            <Chip key={x} className="font-mono">
              {x}
            </Chip>
          ))}
        </div>
      </div>
    </Link>
  )
}

export function PostRow({ p, locale, minutes }: { p: Entry<Post>; locale: Locale; minutes: number }) {
  const t = getDict(locale)
  return (
    <Link
      href={href(locale, "posts", p.slug)}
      className="group -mx-3 flex flex-col gap-1.5 rounded-2xl px-3 py-4 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-baseline sm:gap-6"
    >
      <time dateTime={p.date} className="shrink-0 text-xs text-muted-foreground tabular-nums sm:w-24">
        {formatDate(p.date, locale)}
      </time>
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="font-semibold tracking-tight text-balance group-hover:text-brand-foreground">{pick(p.title, locale)}</h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{pick(p.lead, locale)}</p>
        <p className="text-xs text-muted-foreground">
          {t.enums.postCategory[p.category]} · {minutes} {t.ui.minRead}
        </p>
      </div>
    </Link>
  )
}

export function ResourceCard({ r, locale }: { r: Entry<Resource>; locale: Locale }) {
  const t = getDict(locale)
  return (
    <Link href={href(locale, "resources", r.slug)} className={CARD}>
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <Image src={r.cover} alt={pick(r.coverAlt, locale)!} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <span className="text-xs text-muted-foreground">{t.enums.resourceType[r.type]}</span>
        <h3 className="font-semibold tracking-tight">{pick(r.title, locale)}</h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{pick(r.lead, locale)}</p>
      </div>
    </Link>
  )
}

export function LabCard({ l, locale }: { l: Entry<LabItem>; locale: Locale }) {
  const t = getDict(locale)
  return (
    <a href={l.url} target="_blank" rel="noopener noreferrer" className={CARD}>
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <Image src={l.thumbnail} alt={pick(l.thumbnailAlt, locale)!} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold tracking-tight">{l.name}</h3>
          <ArrowUpRightIcon size={18} className="text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground motion-reduce:transition-none" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{pick(l.tagline, locale)}</p>
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2 text-xs">
          <Chip className={cn(l.state === "live" && "border-brand/40 text-brand-foreground")}>{t.enums.labState[l.state]}</Chip>
          <Chip>{t.enums.labCategory[l.category]}</Chip>
          <span className="ml-auto text-muted-foreground">{formatMonth(l.launchedAt, locale)}</span>
        </div>
      </div>
      <span className="sr-only">({t.ui.newTab})</span>
    </a>
  )
}

export function MoreLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link href={to} className="group inline-flex items-center gap-1 rounded-md text-sm font-medium text-brand-foreground hover:underline underline-offset-4">
      {children}
      <ArrowRightIcon size={14} className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  )
}
