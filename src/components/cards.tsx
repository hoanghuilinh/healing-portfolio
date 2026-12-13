import Image from "next/image"
import Link from "next/link"
import { ViewTransition } from "react"
import type { Entry } from "@/lib/content"
import type { Interaction, LabItem, Post, Project, Shot } from "@/lib/schema"
import { formatDate, formatMonth, getDict, pick } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { cn } from "@/lib/utils"
import { ArrowRightIcon, ArrowUpRightIcon } from "@healing-icons/react"
import { Chip } from "@/components/PageHeader"
import { Button } from "@/components/ui/button"
import { Item, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

/**
 * Thẻ dùng bộ Card của shadcn với style gốc (bo góc, bóng, khoảng cách mặc định).
 * Chỉ thêm: `relative` + link phủ (STRETCH) để cả thẻ bấm được, `pt-0` vì ảnh nằm sát mép trên,
 * và vòng focus khi link trong thẻ được focus bằng bàn phím.
 * Hover (reviews/animation_v01.html G1, G2; Linh duyệt 13/12/2026, đổi quyết định "không hover" trước đó):
 * lớp bọc `.card-lift` (globals.css) nhấc thẻ 2px và hiện bóng vẽ sẵn (chỉ đổi opacity), ảnh phóng 103%;
 * chỉ với chuột, không chạy khi giảm chuyển động. Card giữ nguyên class gốc.
 */
const CARD = "relative pt-0 has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring"
const CARD_IMG = "object-cover transition-transform duration-slow ease-emphasized motion-safe:pointer-fine:group-hover/card:scale-103"

function Lift({ children }: { children: React.ReactNode }) {
  return <div className="card-lift">{children}</div>
}
const STRETCH = "outline-none after:absolute after:inset-0 after:content-['']"

export function ProjectCard({ p, locale, priority, large }: { p: Entry<Project>; locale: Locale; priority?: boolean; large?: boolean }) {
  const t = getDict(locale)
  return (
    <Lift>
      <Card className={CARD}>
        <ViewTransition name={`cover-${p.slug}`} share="cover-morph" default="none">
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
        </ViewTransition>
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
    </Lift>
  )
}

export function ShotCard({ s, locale, index }: { s: Entry<Shot>; locale: Locale; index?: number }) {
  const t = getDict(locale)
  const m = s.media[0]
  return (
    <Lift>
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
    </Lift>
  )
}

export function InteractionCard({ it, locale }: { it: Entry<Interaction>; locale: Locale }) {
  return (
    <Lift>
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
    </Lift>
  )
}

export function PostRow({ p, locale, minutes }: { p: Entry<Post>; locale: Locale; minutes: number }) {
  const t = getDict(locale)
  // Bọc ngoài kéo lề âm bằng đúng padding của `Item` để chữ thẳng hàng với tiêu đề mục; `Item` giữ style gốc.
  return (
    <div className="-mx-4">
      <Item asChild>
        <Link href={href(locale, "posts", p.slug)}>
          <ItemContent>
            <ItemDescription>
              <time dateTime={p.date} className="tabular-nums">
                {formatDate(p.date, locale)}
              </time>
            </ItemDescription>
            <ItemTitle>
              <h3>{pick(p.title, locale)}</h3>
            </ItemTitle>
            <ItemDescription>{pick(p.lead, locale)}</ItemDescription>
            <ItemDescription>
              {t.enums.postCategory[p.category]} · {minutes} {t.ui.minRead}
            </ItemDescription>
          </ItemContent>
        </Link>
      </Item>
    </div>
  )
}

export function LabCard({ l, locale }: { l: Entry<LabItem>; locale: Locale }) {
  const t = getDict(locale)
  return (
    <Lift>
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
    </Lift>
  )
}

export function MoreLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Button asChild variant="link">
      <Link href={to}>
        {children}
        <ArrowRightIcon size={14} className="transition-transform duration-fast ease-standard motion-safe:group-hover/button:translate-x-0.5" />
      </Link>
    </Button>
  )
}
