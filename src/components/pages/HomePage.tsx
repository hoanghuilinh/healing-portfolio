import { Badge } from "@/components/ui/badge"
import Image from "next/image"
import Link from "next/link"
import { getCv, getExperience, getLab, getPosts, getProfile, getProjects, getShots, readingTime } from "@/lib/content"
import { getDict, pick } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { CONTAINER } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { LabCard, MoreLink, PostRow, ProjectCard, ShotCard } from "@/components/cards"
import { SectionTitle } from "@/components/PageHeader"
import { ShotGallery } from "@/components/ShotGallery"
import { ArrowRightIcon, DownloadIcon } from "@healing-icons/react"

export async function HomePage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const [profile, experience, cv, projects, lab, shots, posts] = await Promise.all([
    getProfile(),
    getExperience(),
    getCv(),
    getProjects(locale),
    getLab(),
    getShots(locale),
    getPosts(locale),
  ])
  const first = pick(profile.firstName, locale)!
  const rest = profile.name.slice(0, profile.name.length - first.length)
  const featured = projects
    .filter((p) => p.featured)
    .concat(projects.filter((p) => !p.featured))
    .slice(0, 3)

  return (
    <div className={`${CONTAINER} flex flex-col gap-16 pt-10 pb-8 sm:gap-20 sm:pt-16`}>
      {/* Hero, giữ tinh thần Framer: avatar, lời chào, tên chuyển màu, giới thiệu, triết lý */}
      <section aria-labelledby="hello" className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Image
            src={profile.avatar}
            alt={pick(profile.avatarAlt, locale)!}
            width={72}
            height={72}
            loading="eager"
            className="size-16 rounded-block object-cover sm:size-[72px]"
          />
          {profile.availability !== "busy" && (
            <Badge variant="outline" className="h-auto max-w-full min-w-0 shrink gap-2 justify-start px-3 py-1 text-left whitespace-normal wrap-anywhere">
              <span className="relative flex size-2 shrink-0">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex size-2 rounded-full bg-brand" />
              </span>
              {t.home.available}
            </Badge>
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

      {/* Nơi đã làm: hàng logo gọn, chi tiết ở trang Giới thiệu */}
      <section aria-labelledby="companies" className="-mt-6 flex flex-col gap-3 sm:-mt-8">
        <h2 id="companies" className="text-sm text-muted-foreground">
          {t.home.companies}
        </h2>
        <ul className="flex flex-wrap gap-x-5 gap-y-3">
          {experience.items.map((e) => (
            <li key={e.company} className="flex items-center gap-2 text-sm font-medium">
              {e.logo ? (
                <Image src={e.logo} alt="" width={28} height={28} className="size-7 rounded-lg" />
              ) : (
                <span className="size-7 rounded-lg bg-muted" />
              )}
              {e.company}
              {!e.end && <span className="text-xs font-normal text-brand-foreground">/{t.home.current}</span>}
            </li>
          ))}
        </ul>
      </section>

      {/* Dự án tiêu biểu */}
      <section aria-labelledby="featured" className="reveal">
        <SectionTitle id="featured" action={<MoreLink to={href(locale, "projects")}>{t.ui.viewAll}</MoreLink>}>
          {t.home.featured}
        </SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2">
          {featured.map((p, i) => (
            <div key={p.slug} className={i === 0 ? "sm:col-span-2" : undefined}>
              {/* Không ưu tiên tải: khối này nằm dưới phần giới thiệu, ngoài màn hình đầu ở cả điện thoại và máy tính. */}
              <ProjectCard p={p} locale={locale} large={i === 0} />
            </div>
          ))}
        </div>
      </section>

      {/* Dự án cá nhân (Lab) */}
      <section aria-labelledby="lab" className="reveal">
        <SectionTitle id="lab" action={<MoreLink to={href(locale, "lab")}>{t.ui.viewAll}</MoreLink>}>
          {t.home.lab}
        </SectionTitle>
        <p className="-mt-2 mb-4 text-sm text-muted-foreground">{t.home.labIntro}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {lab.slice(0, 2).map((l) => (
            <LabCard key={l.slug} l={l} locale={locale} />
          ))}
        </div>
      </section>

      {/* Khoảnh khắc */}
      <section aria-labelledby="shots" className="reveal">
        <SectionTitle id="shots" action={<MoreLink to={href(locale, "shots")}>{t.ui.viewAll}</MoreLink>}>
          {t.home.shots}
        </SectionTitle>
        <ShotGallery shots={shots.slice(0, 6)} locale={locale}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {shots.slice(0, 6).map((s, i) => (
              <ShotCard key={s.slug} s={s} locale={locale} index={i} />
            ))}
          </div>
        </ShotGallery>
      </section>

      {/* Bài viết */}
      {posts.length > 0 && (
        <section aria-labelledby="posts" className="reveal">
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

      <ContactCta locale={locale} />
    </div>
  )
}

export function ContactCta({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  return (
    <section className="reveal relative overflow-hidden rounded-block bg-sidebar p-6 text-sidebar-foreground sm:p-10">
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
