import { Separator } from "@/components/ui/separator"
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjects, getShots } from "@/lib/content";
import { imageSize } from "@/lib/image-size";
import { formatDate, getDict, pick } from "@/i18n";
import { href, type Locale } from "@/lib/routes";
import { CONTAINER, CONTAINER_WIDE, WIDE_IMAGE_SIZES } from "@/lib/site";
import { FilterGrid } from "@/components/FilterGrid";
import { Chip, PageHeader, SampleBadge } from "@/components/PageHeader";
import { ShotCard } from "@/components/cards";
import { ShotGallery } from "@/components/ShotGallery";
import { ArrowLeftIcon, ArrowRightIcon } from "@healing-icons/react";

export async function ShotsPage({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const shots = await getShots(locale);
  const kinds = [...new Set(shots.map((s) => s.kind))];
  return (
    <div className={`${CONTAINER_WIDE} pb-8`}>
      <PageHeader title={t.shots.title} lead={t.shots.lead} />
      <ShotGallery shots={shots} locale={locale}>
        <FilterGrid
          label={t.shots.filter}
          allLabel={t.ui.all}
          options={kinds.map((v) => ({ value: v, label: t.enums.shotKind[v] }))}
          cats={shots.map((s) => [s.kind])}
          unit={t.shots.unit}
          className="grid-cols-2 lg:grid-cols-3"
        >
          {shots.map((s, i) => (
            <ShotCard key={s.slug} s={s} locale={locale} index={i} />
          ))}
        </FilterGrid>
      </ShotGallery>
    </div>
  );
}

export async function ShotDetail({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const t = getDict(locale);
  const shots = await getShots(locale);
  const i = shots.findIndex((s) => s.slug === slug);
  if (i < 0) notFound();
  const s = shots[i];
  const project = s.project
    ? (await getProjects(locale)).find((p) => p.slug === s.project)
    : undefined;
  const sizes = await Promise.all(s.media.map((m) => imageSize(m.image)));
  const prev = shots[i - 1];
  const next = shots[i + 1];
  return (
    <article className="pb-8">
      <div className={`${CONTAINER} pt-8 sm:pt-12`}>
        <Link
          href={href(locale, "shots")}
          className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon size={16} />
          {t.shots.title}
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>{t.enums.shotKind[s.kind]}</span>
          <span aria-hidden>·</span>
          <time dateTime={s.date}>{formatDate(s.date, locale)}</time>
          {s.sample && <SampleBadge locale={locale} />}
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance">
          {pick(s.title, locale)}
        </h1>
        {s.note && (
          <p className="mt-3 leading-relaxed text-pretty text-muted-foreground">
            {pick(s.note, locale)}
          </p>
        )}
      </div>
      <div className={`${CONTAINER_WIDE} mt-8 flex flex-col gap-4`}>
        {s.media.map((m, k) => (
          <Image
            key={m.image}
            src={m.image}
            alt={pick(m.alt, locale)!}
            width={sizes[k].width}
            height={sizes[k].height}
            preload={k === 0}
            fetchPriority={k === 0 ? "high" : undefined}
            sizes={WIDE_IMAGE_SIZES}
            className="h-auto w-full rounded-lg border border-border bg-muted"
          />
        ))}
      </div>
      <div className={`${CONTAINER} mt-6 flex flex-col gap-6`}>
        <div className="flex flex-wrap items-center gap-2">
          {s.tags.map((tag) => (
            <Chip key={tag}>#{tag}</Chip>
          ))}
          {project && (
            <Link
              href={href(locale, "projects", project.slug)}
              className="ml-auto text-sm font-medium text-sidebar-primary underline-offset-4 hover:underline"
            >
              {t.shots.fromProject}: {pick(project.title, locale)}
            </Link>
          )}
        </div>
        <div className="flex flex-col gap-6">
          <Separator />
          <nav className="flex justify-between gap-4 text-sm">
          {prev ? (
            <Link
              href={href(locale, "shots", prev.slug)}
              className="inline-flex min-w-0 items-center gap-1.5 rounded-md hover:text-sidebar-primary"
            >
              <ArrowLeftIcon size={16} className="shrink-0" />
              <span className="min-w-0 wrap-anywhere">{pick(prev.title, locale)}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={href(locale, "shots", next.slug)}
              className="inline-flex min-w-0 items-center gap-1.5 rounded-md text-right hover:text-sidebar-primary"
            >
              <span className="min-w-0 wrap-anywhere">{pick(next.title, locale)}</span>
              <ArrowRightIcon size={16} className="shrink-0" />
            </Link>
          )}
        </nav>
        </div>
      </div>
    </article>
  );
}
