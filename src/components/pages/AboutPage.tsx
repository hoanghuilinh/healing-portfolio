import Image from "next/image"
import { getEducation, getExperience, getProfile } from "@/lib/content"
import { formatMonth, formatRange, getDict, pick } from "@/i18n"
import type { Locale } from "@/lib/routes"
import { CONTAINER } from "@/lib/site"
import { MDX } from "@/components/mdx/MDX"
import { Chip, PageHeader, SectionTitle } from "@/components/PageHeader"
import { MapPinIcon } from "@healing-icons/react"
import { ContactCta } from "@/components/pages/HomePage"

export async function AboutPage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const [profile, experience, education] = await Promise.all([getProfile(), getExperience(), getEducation()])
  const about = pick(profile.about as { vi: string; en?: string }, locale)
  return (
    <div className={`${CONTAINER} flex flex-col gap-14 pb-8`}>
      <div>
        <PageHeader title={t.about.title} lead={pick(profile.headline, locale)} />
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          <Image src={profile.avatar} alt={pick(profile.avatarAlt, locale)!} width={160} height={160} loading="eager" className="size-32 rounded-lg object-cover sm:size-40" />
          <div className="flex flex-col gap-3">
            <p className="text-xl font-semibold">{profile.name}</p>
            <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPinIcon size={16} />
              {pick(profile.location, locale)}
            </p>
            <p className="leading-relaxed text-muted-foreground">{pick(profile.intro, locale)}</p>
          </div>
        </div>
        {about && <MDX source={about} className="mt-10" />}
      </div>

      {profile.stats.length > 0 && (
        <dl className="-mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {profile.stats.map((s) => (
            <div key={s.value + s.label.vi} className="rounded-lg bg-muted p-4">
              <dt className="sr-only">{pick(s.label, locale)}</dt>
              <dd className="text-2xl font-semibold tracking-tight">{s.value}</dd>
              <dd className="mt-0.5 text-xs text-muted-foreground">{pick(s.label, locale)}</dd>
            </div>
          ))}
        </dl>
      )}

      {profile.values.length > 0 && (
        <section aria-labelledby="values" className="reveal">
          <SectionTitle id="values">{t.about.values}</SectionTitle>
          <ul className="grid gap-3 sm:grid-cols-2">
            {profile.values.map((v, i) => (
              <li key={i} className="rounded-lg bg-primary/10 p-5 text-pretty italic">
                {pick(v, locale)}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="exp" className="reveal">
        <SectionTitle id="exp">{t.about.experience}</SectionTitle>
        <ol className="flex flex-col gap-8">
          {experience.items.map((e) => (
            <li key={e.company} className="flex gap-4">
              {e.logo ? <Image src={e.logo} alt="" width={44} height={44} className="size-11 shrink-0 rounded-lg" /> : <span className="size-11 shrink-0 rounded-lg bg-muted" />}
              <div className="flex min-w-0 flex-col gap-1.5">
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <h3 className="font-semibold">{pick(e.role, locale)}</h3>
                  <span className="text-sm text-muted-foreground">{e.company}</span>
                </div>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {formatRange(e.start, e.end, locale, t.ui.present)}
                  {e.location && ` · ${pick(e.location, locale)}`}
                </p>
                {e.summary && <p className="text-sm leading-relaxed">{pick(e.summary, locale)}</p>}
                {e.highlights.length > 0 && (
                  <ul className="mt-1 flex list-disc flex-col gap-1 pl-5 text-sm text-muted-foreground marker:text-sidebar-primary">
                    {e.highlights.map((h, i) => (
                      <li key={i}>{pick(h, locale)}</li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>

      {profile.process.length > 0 && (
        <section aria-labelledby="process" className="reveal">
          <SectionTitle id="process">{t.about.process}</SectionTitle>
          <ol className="grid gap-3 sm:grid-cols-2">
            {profile.process.map((s, i) => (
              <li key={i} className="rounded-lg border border-border p-4">
                <span className="text-xs font-semibold text-sidebar-primary tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-1 font-semibold">{pick(s.title, locale)}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{pick(s.text, locale)}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="skills" className="reveal">
        <SectionTitle id="skills">{t.about.skills}</SectionTitle>
        <div className="flex flex-col gap-4">
          {profile.skills.map((g) => (
            <div key={g.group.vi} className="flex flex-col gap-2 sm:flex-row sm:gap-6">
              <p className="w-28 shrink-0 text-sm font-medium">{pick(g.group, locale)}</p>
              <div className="flex flex-wrap gap-1.5">
                {g.items.map((s) => (
                  <Chip key={s}>{s}</Chip>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="edu" className="reveal grid gap-8 sm:grid-cols-2">
        <div>
          <SectionTitle id="edu">{t.about.education}</SectionTitle>
          <ul className="flex flex-col gap-3">
            {education.schools.map((s) => (
              <li key={s.school.vi}>
                <p className="font-medium">{pick(s.school, locale)}</p>
                <p className="text-sm text-muted-foreground">
                  {pick(s.degree, locale)} · {formatRange(s.start, s.end, locale, t.ui.present)}
                </p>
              </li>
            ))}
          </ul>
        </div>
        {education.certifications.length > 0 && (
          <div>
            <SectionTitle>{t.about.certifications}</SectionTitle>
            <ul className="flex flex-col gap-3">
              {education.certifications.map((c) => (
                <li key={c.name}>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {c.issuer} · {formatMonth(c.date, locale)}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <ContactCta locale={locale} />
    </div>
  )
}
