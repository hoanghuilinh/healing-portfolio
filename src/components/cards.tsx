import Image from "next/image"
import Link from "next/link"
import type { Entry } from "@/lib/content"
import type { Interaction, LabItem, Post, Project, Shot } from "@/lib/schema"
import { formatDate, formatMonth, getDict, pick } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { cn } from "@/lib/utils"
import { ArrowRightIcon, ArrowUpRightIcon } from "@healing-icons/react"
import { Chip } from "@/components/PageHeader"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

/**
 * Thẻ dùng bộ Card của shadcn với style gốc (bo góc, bóng, khoảng cách mặc định), không hiệu ứng hover tự làm.
 * Chỉ thêm: `relative` + link phủ (STRETCH) để cả thẻ bấm được, `pt-0` vì ảnh nằm sát mép trên,
 * và vòng focus khi link trong thẻ được focus bằng bàn phím.
 */
const CARD = "relative pt-0 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring"
const CARD_IMG = "object-cover"
const STRETCH = "outline-none after:absolute after:inset-0 after:content-['']"

export function ProjectCard({ p, locale, priority, large }: { p: Entry<Project>; locale: Locale; priority?: boolean; large?: boolean }) {
  const t = getDict(locale)
  return (
    <Card className={CARD}>
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <Image
          src={p.cover}
          alt={pick(p.coverAlt, locale)!}
          fill
          loading={priority ? "eager" : undefined}
          fetchPriority={priority ? "high" : undefined}
          sizes={large ? "(min-width: 1024px) 720px, 100vw" : "(min-width: 768px) 50vw, 100vw"}
          className={CARD_IMG}
        />
      </div>
      <CardHeader>
        <CardDescription className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium text-foreground">{p.personal ? t.projects.personal : p.client}</span>
          <span aria-hidden>·</span>
          <span>{t.enums.industry[p.industry]}</span>
        </CardDescription>
        <CardTitle>
          <h3>
            <Link href={href(locale, "projects", p.slug)} className={STRETCH}>
              {pick(p.title, locale)}
            </Link>
          </h3>
        </CardTitle>
        <CardDescription className="line-clamp-2">{pick(p.lead, locale)}</CardDescription>
      </CardHeader>
      {p.metrics.length > 0 && (
        <CardFooter className="mt-auto">
          <dl className="flex flex-wrap gap-x-5 gap-y-1">
            {p.metrics.slice(0, 2).map((m) => (
              <div key={m.value} className="flex items-baseline gap-1.5">
                <dt className="sr-only">{pick(m.label, locale)}</dt>
                <dd className="font-semibold text-primary">{m.value}</dd>
                <dd className="text-xs text-muted-foreground">{pick(m.label, locale)}</dd>
              </div>
            ))}
          </dl>
        </CardFooter>
      )}
    </Card>
  )
}

export function ShotCard({ s, locale, index }: { s: Entry<Shot>; locale: Locale; index?: number }) {
  const t = getDict(locale)
  const m = s.media[0]
  return (
    <Card size="sm" className={CARD}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image src={m.image} alt={pick(m.alt, locale)!} fill sizes="(min-width: 1024px) 33vw, 50vw" className={CARD_IMG} />
      </div>
      {/* Điện thoại (lưới 2 cột, thẻ hẹp): tên tối đa 2 dòng, loại xuống dòng dưới, thay vì cắt còn vài chữ. */}
      <CardContent className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
        <CardTitle className="min-w-0">
          <Link href={href(locale, "shots", s.slug)} data-shot={index} className={cn(STRETCH, "line-clamp-2 sm:line-clamp-1")}>
            {pick(s.title, locale)}
          </Link>
        </CardTitle>
        <CardDescription className="shrink-0 text-xs">{t.enums.shotKind[s.kind]}</CardDescription>
      </CardContent>
    </Card>
  )
}

export function InteractionCard({ it, locale }: { it: Entry<Interaction>; locale: Locale }) {
  return (
    <Card className={CARD}>
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <Image src={it.thumbnail} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className={CARD_IMG} />
      </div>
      <CardHeader>
        <CardTitle>
          <h3>
            <Link href={href(locale, "interactions", it.slug)} className={STRETCH}>
              {pick(it.title, locale)}
            </Link>
          </h3>
        </CardTitle>
        <CardDescription className="line-clamp-2">{pick(it.lead, locale)}</CardDescription>
      </CardHeader>
      <CardFooter className="mt-auto flex-wrap gap-1.5">
        {it.tech.map((x) => (
          <Chip key={x} className="tabular-nums">
            {x}
          </Chip>
        ))}
      </CardFooter>
    </Card>
  )
}

export function PostRow({ p, locale, minutes }: { p: Entry<Post>; locale: Locale; minutes: number }) {
  const t = getDict(locale)
  return (
    <Link
      href={href(locale, "posts", p.slug)}
      className="group -mx-3 flex flex-col gap-1.5 rounded-lg px-3 py-4 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:items-baseline sm:gap-6"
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

export function LabCard({ l, locale }: { l: Entry<LabItem>; locale: Locale }) {
  const t = getDict(locale)
  return (
    <Card className={CARD}>
      <div className="relative aspect-[16/10] overflow-hidden bg-muted">
        <Image
          src={l.thumbnail}
          alt={pick(l.thumbnailAlt, locale)!}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className={CARD_IMG}
        />
      </div>
      <CardHeader>
        <CardTitle>
          <h3>
            <a href={l.url} target="_blank" rel="noopener noreferrer" className={STRETCH}>
              {l.name}
              <span className="sr-only"> ({t.ui.newTab})</span>
            </a>
          </h3>
        </CardTitle>
        <CardAction>
          <ArrowUpRightIcon size={18} className="text-muted-foreground" />
        </CardAction>
        <CardDescription>{pick(l.tagline, locale)}</CardDescription>
      </CardHeader>
      <CardFooter className="mt-auto flex-wrap gap-1.5">
        <Chip>{t.enums.labState[l.state]}</Chip>
        <Chip>{t.enums.labCategory[l.category]}</Chip>
        <CardDescription className="ml-auto text-xs">{formatMonth(l.launchedAt, locale)}</CardDescription>
      </CardFooter>
    </Card>
  )
}

export function MoreLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      href={to}
      className="group inline-flex items-center gap-1 rounded-md text-sm font-medium text-brand-foreground hover:underline underline-offset-4"
    >
      {children}
      <ArrowRightIcon size={14} className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" />
    </Link>
  )
}
