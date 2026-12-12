import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPosts, getProject, getProjects, headings, readingTime } from "@/lib/content";
import { formatRange, getDict, pick } from "@/i18n";
import { href, type Locale } from "@/lib/routes";
import { CONTAINER, CONTAINER_WIDE, COVER_QUALITY, WIDE_IMAGE_SIZES } from "@/lib/site";
import { ReadingProgress, TocNav } from "@/components/TocNav";
import { MDX } from "@/components/mdx/MDX";
import { FilterGrid } from "@/components/FilterGrid";
import { PageHeader, SampleBadge } from "@/components/PageHeader";
import { PostRow, ProjectCard } from "@/components/cards";
import { ArrowLeftIcon, ArrowRightIcon } from "@healing-icons/react";
import { ContactCta } from "@/components/pages/HomePage";

export async function ProjectsPage({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const projects = await getProjects(locale);
  const industries = [...new Set(projects.map((p) => p.industry))];
  return (
    <div className={`${CONTAINER_WIDE} pb-8`}>
      <PageHeader title={t.projects.title} lead={t.projects.lead} />
      <FilterGrid
        label={t.projects.filterIndustry}
        allLabel={t.ui.all}
        options={industries.map((v) => ({
          value: v,
          label: t.enums.industry[v],
        }))}
        cats={projects.map((p) => [p.industry])}
        unit={t.projects.unit}
        className="md:grid-cols-2"
      >
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} p={p} locale={locale} priority={i === 0} />
        ))}
      </FilterGrid>
    </div>
  );
}

export async function ProjectDetail({
  locale,
  slug,
}: {
  locale: Locale;
  slug: string;
}) {
  const t = getDict(locale);
  const p = await getProject(locale, slug);
  if (!p) notFound();
  const all = await getProjects(locale);
  const next = all[(all.findIndex((x) => x.slug === slug) + 1) % all.length];
  const related = (await getPosts(locale)).filter((x) => x.projects.includes(slug));
  const body = pick(p.body, locale) ?? "";
  const toc = headings(body);
  const meta: [string, string][] = [
    [t.projects.client, p.client],
    [t.projects.role, pick(p.role, locale)!],
    [t.projects.timeline, formatRange(p.start, p.end, locale, t.ui.present)],
    ...(p.team
      ? [[t.projects.team, pick(p.team, locale)!] as [string, string]]
      : []),
    [
      t.projects.platforms,
      p.platforms.map((x) => t.enums.platforms[x]).join(", "),
    ],
    [
      t.projects.services,
      p.services.map((x) => t.enums.services[x]).join(", "),
    ],
  ];

  return (
    <article id="case-study" className="pb-8">
      <ReadingProgress targetId="case-study" />
      <div className={`${CONTAINER} pt-8 sm:pt-12`}>
        <Link
          href={href(locale, "projects")}
          className="inline-flex items-center gap-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon size={16} />
          {t.projects.title}
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span className="font-medium text-foreground">
            {p.client}
          </span>
          <span aria-hidden>·</span>
          <span>{t.enums.industry[p.industry]}</span>
          {p.sample && <SampleBadge locale={locale} />}
        </div>
        <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-[2.5rem]">
          {pick(p.title, locale)}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-pretty text-muted-foreground">
          {pick(p.lead, locale)}
        </p>
      </div>

      <div className={`${CONTAINER_WIDE} mt-8`}>
        <div className="relative aspect-[16/10] overflow-hidden rounded-block border border-border bg-muted">
          <Image
            src={p.cover}
            alt={pick(p.coverAlt, locale)!}
            fill
            preload
            fetchPriority="high"
            sizes={WIDE_IMAGE_SIZES}
            quality={COVER_QUALITY}
            className="object-cover"
          />
        </div>
      </div>

      <div
        className={`${CONTAINER} mt-8 xl:grid xl:max-w-6xl xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-12`}
      >
        <div className="min-w-0 xl:[&_figure]:mx-0">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-y border-border py-6 sm:grid-cols-3">
            {meta.map(([k, v]) => (
              <div key={k}>
                <dt className="text-xs text-muted-foreground">{k}</dt>
                <dd className="mt-1 text-sm font-medium">{v}</dd>
              </div>
            ))}
          </dl>
          {toc.length > 2 && (
            <nav
              aria-label={t.ui.onThisPage}
              className="mt-8 rounded-block bg-muted p-4 xl:hidden"
            >
              <p className="text-xs font-medium text-muted-foreground">
                {t.ui.onThisPage}
              </p>
              <ol className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <MDX source={body} className="mt-10" />

          {related.length > 0 && (
            <section aria-labelledby="related-posts" className="mt-16">
              <h2 id="related-posts" className="text-xl font-semibold tracking-tight">
                {t.projects.relatedPosts}
              </h2>
              <div className="mt-3 divide-y divide-border">
                {related.map((x) => (
                  <PostRow key={x.slug} p={x} locale={locale} minutes={readingTime(pick(x.body, locale))} />
                ))}
              </div>
            </section>
          )}

          {next && next.slug !== p.slug && (
            <Link
              href={href(locale, "projects", next.slug)}
              className="group mt-16 flex items-center justify-between gap-4 rounded-block border border-border p-5 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
            >
              <div>
                <p className="text-xs text-muted-foreground">
                  {t.projects.nextProject}
                </p>
                <p className="mt-1 font-semibold tracking-tight">
                  {pick(next.title, locale)}
                </p>
              </div>
              <ArrowRightIcon
                size={20}
                className="shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              />
            </Link>
          )}
          <div className="mt-16">
            <ContactCta locale={locale} />
          </div>
        </div>
        {toc.length > 2 && (
          <aside className="hidden xl:block">
            <TocNav items={toc} label={t.ui.onThisPage} />
          </aside>
        )}
      </div>
    </article>
  );
}
