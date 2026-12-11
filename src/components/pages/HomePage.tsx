import Image from "next/image"
import Link from "next/link"
import { getCv, getEducation, getExperience, getLab, getPosts, getProfile, getProjects, getShots, readingTime } from "@/lib/content"
import { formatMonth, formatRange, getDict, pick } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { CONTAINER } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { LabCard, MoreLink, PostRow, ProjectCard, ShotCard } from "@/components/cards"
import { SectionTitle } from "@/components/PageHeader"
import { ArrowRightIcon, DownloadIcon, GraduationCapIcon, StarIcon } from "@healing-icons/react"

export async function HomePage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const [profile, experience, education, cv, projects, lab, shots, posts] = await Promise.all([
    getProfile(),
    getExperience(),
    getEducation(),
    getCv(),
    getProjects(locale),
    getLab(),
    getShots(locale),
    getPosts(locale),
  ])
  const first = pick(profile.firstName, locale)!
  const rest = profile.name.slice(0, profile.name.length - first.length)
  const featured = projects.filter((p) => p.featured).concat(projects.filter((p) => !p.featured)).slice(0, 3)

  return (
    <div className={`${CONTAINER} flex flex-col gap-16 pt-10 pb-8 sm:gap-20 sm:pt-16`}>
      {/* Hero, giữ tinh thần Framer: avatar, lời chào, tên chuyển màu, giới thiệu, triết lý */}
      <section aria-labelledby="hello" className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Image src={profile.avatar} alt={pick(profile.avatarAlt, locale)!} width={72} height={72} priority className="size-16 rounded-2xl object-cover sm:size-[72px]" />
          {profile.availability !== "busy" && (
            <p className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-brand" />
              </span>
              {t.home.available}
            </p>
          )}
        </div>
        <h1 id="hello" className="text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-[2.5rem]">
          {t.home.hello} {rest}
          <span className="text-shimmer">{first}</span>
        </h1>
        <p className="text-lg font-medium text-pretty">{pick(profile.headline, locale)}</p>
        <p className="leading-relaxed text-pretty text-muted-foreground">{pick(profile.intro, locale)}</p>
        {profile.values.length > 0 && (
          <ul className="flex flex-col gap-1.5 border-l-2 border-brand pl-4 text-sm text-muted-foreground italic">
            {profile.values.map((v, i) => (
              <li key={i}>{pick(v, locale)}</li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-2">
          <Button asChild size="lg" className="rounded-full px-5">
            <Link href={href(locale, "projects")}>
              {t.home.viewProjects}
              <ArrowRightIcon size={16} />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full px-5">
            <a href={locale === "vi" ? cv.pdfVi : cv.pdfEn} download>
              <DownloadIcon size={16} />
              {t.home.downloadCv}
            </a>
          </Button>
        </div>
      </section>

      {/* Công ty: danh sách logo như Framer, thêm vai trò và thời gian */}
      <section aria-labelledby="companies">
        <SectionTitle id="companies" action={<MoreLink to={href(locale, "about")}>{t.nav.about}</MoreLink>}>
          {t.home.companies}
        </SectionTitle>
        <ul className="flex flex-col">
          {experience.items.map((e) => (
            <li key={e.company} className="flex items-center gap-3 border-b border-border py-3 last:border-b-0">
              {e.logo ? (
                <Image src={e.logo} alt="" width={40} height={40} className="size-10 rounded-xl" />
              ) : (
                <span className="size-10 rounded-xl bg-muted" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{e.company}</p>
                <p className="truncate text-sm text-muted-foreground">{pick(e.role, locale)}</p>
              </div>
              <p className="shrink-0 text-right text-xs text-muted-foreground tabular-nums">
                {e.end ? formatRange(e.start, e.end, locale, t.ui.present) : <span className="font-medium text-brand-foreground">/{t.home.current}</span>}
              </p>
            </li>
          ))}
        </ul>
        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {profile.stats.map((s) => (
            <div key={s.value + s.label.vi} className="rounded-2xl bg-muted p-4">
              <dt className="sr-only">{pick(s.label, locale)}</dt>
              <dd className="text-2xl font-semibold tracking-tight">{s.value}</dd>
              <dd className="mt-0.5 text-xs text-muted-foreground">{pick(s.label, locale)}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Dự án tiêu biểu */}
      <section aria-labelledby="featured">
        <SectionTitle id="featured" action={<MoreLink to={href(locale, "projects")}>{t.ui.viewAll}</MoreLink>}>
          {t.home.featured}
        </SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          {featured.map((p, i) => (
            <div key={p.slug} className={i === 0 ? "sm:col-span-2" : undefined}>
              <ProjectCard p={p} locale={locale} priority={i === 0} large={i === 0} />
            </div>
          ))}
        </div>
      </section>

      {/* Cách làm việc */}
      <section aria-labelledby="process">
        <SectionTitle id="process">{t.home.process}</SectionTitle>
        <ol className="grid gap-3 sm:grid-cols-2">
          {profile.process.map((s, i) => (
            <li key={i} className="rounded-2xl border border-border p-4">
              <span className="font-mono text-xs text-brand-foreground">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-1 font-semibold">{pick(s.title, locale)}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{pick(s.text, locale)}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Lab */}
      <section aria-labelledby="lab">
        <SectionTitle id="lab" action={<MoreLink to={href(locale, "lab")}>{t.ui.viewAll}</MoreLink>}>
          {t.home.lab}
        </SectionTitle>
        <p className="-mt-2 mb-4 text-sm text-muted-foreground">{t.home.labIntro}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {lab.slice(0, 4).map((l) => (
            <LabCard key={l.slug} l={l} locale={locale} />
          ))}
        </div>
      </section>

      {/* Khoảnh khắc */}
      <section aria-labelledby="shots">
        <SectionTitle id="shots" action={<MoreLink to={href(locale, "shots")}>{t.ui.viewAll}</MoreLink>}>
          {t.home.shots}
        </SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {shots.slice(0, 6).map((s) => (
            <ShotCard key={s.slug} s={s} locale={locale} />
          ))}
        </div>
      </section>

      {/* Bài viết */}
      {posts.length > 0 && (
        <section aria-labelledby="posts">
          <SectionTitle id="posts" action={<MoreLink to={href(locale, "posts")}>{t.ui.viewAll}</MoreLink>}>
            {t.home.posts}
          </SectionTitle>
          <div className="flex flex-col">
            {posts.slice(0, 3).map((p) => (
              <PostRow key={p.slug} p={p} locale={locale} minutes={readingTime(pick(p.body, locale))} />
            ))}
          </div>
        </section>
      )}

      {/* Học vấn và chứng chỉ */}
      <section aria-labelledby="edu">
        <SectionTitle id="edu">{t.home.education}</SectionTitle>
        <ul className="flex flex-col">
          {education.schools.map((s) => (
            <li key={s.school.vi} className="flex items-center gap-3 border-b border-border py-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-muted">
                <GraduationCapIcon size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{pick(s.school, locale)}</p>
                <p className="text-sm text-muted-foreground">{pick(s.degree, locale)}</p>
              </div>
              <p className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatRange(s.start, s.end, locale, t.ui.present)}</p>
            </li>
          ))}
          {education.certifications.map((c) => (
            <li key={c.name} className="flex items-center gap-3 border-b border-border py-3 last:border-b-0">
              <span className="flex size-10 items-center justify-center rounded-xl bg-muted">
                <StarIcon size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-muted-foreground">{c.issuer}</p>
              </div>
              <p className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatMonth(c.date, locale)}</p>
            </li>
          ))}
        </ul>
      </section>

      <ContactCta locale={locale} />
    </div>
  )
}

export function ContactCta({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  return (
    <section className="relative overflow-hidden rounded-[20px] bg-sidebar p-6 text-sidebar-foreground sm:p-10">
      <div aria-hidden className="shell-glow absolute inset-0 opacity-90" />
      <div className="relative flex flex-col gap-3">
        <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{t.home.ctaTitle}</h2>
        <p className="max-w-xl text-sidebar-muted-foreground">{t.home.ctaText}</p>
        <div className="mt-3">
          <Button asChild size="lg" className="rounded-full bg-sidebar-primary px-5 text-sidebar hover:bg-sidebar-primary/90">
            <Link href={href(locale, "contact")}>
              {t.nav.contact}
              <ArrowRightIcon size={16} />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
