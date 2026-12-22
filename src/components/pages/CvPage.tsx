import Image from "next/image"
import { getCv, getEducation, getExperience, getProfile } from "@/lib/content"
import { formatDate, formatMonth, formatRange, getDict, pick } from "@/i18n"
import type { Locale } from "@/lib/routes"
import { SITE_URL } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { DownloadIcon } from "@healing-icons/react"
import { PrintButton } from "@/components/PrintButton"

/** CV bản web: một tờ A4 gọn, in ra giữ nguyên bố cục (xem @media print trong globals.css). */
export async function CvPage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const [profile, experience, education, cv] = await Promise.all([getProfile(), getExperience(), getEducation(), getCv()])
  return (
    <div className="mx-auto w-full max-w-4xl px-5 pt-8 pb-8 sm:px-8 sm:pt-12 print:max-w-none print:p-0">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{t.cv.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.cv.lead} {t.cv.updated} {formatDate(cv.updatedAt, locale)}.
          </p>
        </div>
        <div className="flex gap-2">
          <PrintButton label={t.cv.print} />
          <Button asChild>
            <a href={locale === "vi" ? cv.pdfVi : cv.pdfEn} download>
              <DownloadIcon size={16} />
              {t.cv.download}
            </a>
          </Button>
        </div>
      </div>

      <article className="cv-sheet rounded-lg border border-border bg-card p-6 text-card-foreground sm:p-10 print:rounded-none print:border-0 print:p-0">
        {/* Dưới 400px ảnh nằm trên chữ: cạnh ảnh 80px, cột chữ chỉ còn khoảng 140px. min-w-0 và wrap-break-word để tên, email, địa chỉ web dài xuống dòng thay vì đẩy tràn trang. */}
        <header className="flex flex-col items-start gap-5 border-b border-border pb-6 min-[400px]:flex-row">
          <Image src={profile.avatar} alt="" width={80} height={80} className="size-20 rounded-lg object-cover" />
          <div className="flex min-w-0 flex-1 flex-col gap-1 wrap-break-word">
            <p className="text-2xl font-semibold tracking-tight">{profile.name}</p>
            <p className="font-medium text-sidebar-primary">{pick(profile.headline, locale)}</p>
            <p className="text-sm text-muted-foreground">
              {pick(profile.location, locale)} · {profile.email} · {SITE_URL.replace(/^https?:\/\//, "")}
            </p>
          </div>
        </header>

        <div className="grid gap-8 pt-6 sm:grid-cols-[1fr_14rem] print:grid-cols-[1fr_14rem]">
          <div className="flex flex-col gap-6">
            <section>
              <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{t.cv.summary}</h2>
              <p className="mt-2 text-sm leading-relaxed">{pick(cv.summary, locale)}</p>
            </section>
            <section>
              <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{t.about.experience}</h2>
              <ol className="mt-3 flex flex-col gap-5">
                {experience.items.map((e) => (
                  <li key={e.company} className="break-inside-avoid">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <p className="font-semibold">
                        {pick(e.role, locale)}, {e.company}
                      </p>
                      <p className="text-xs text-muted-foreground tabular-nums">{formatRange(e.start, e.end, locale, t.ui.present)}</p>
                    </div>
                    {e.summary && <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{pick(e.summary, locale)}</p>}
                    {e.highlights.length > 0 && (
                      <ul className="mt-1.5 list-disc pl-5 text-sm marker:text-sidebar-primary">
                        {e.highlights.map((h, i) => (
                          <li key={i}>{pick(h, locale)}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <aside className="flex flex-col gap-6">
            <section>
              <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{t.about.skills}</h2>
              <div className="mt-2 flex flex-col gap-3">
                {profile.skills.map((g) => (
                  <div key={g.group.vi}>
                    <p className="text-sm font-medium">{pick(g.group, locale)}</p>
                    <p className="text-sm text-muted-foreground">{g.items.join(", ")}</p>
                  </div>
                ))}
              </div>
            </section>
            <section>
              <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{t.about.education}</h2>
              {education.schools.map((s) => (
                <div key={s.school.vi} className="mt-2">
                  <p className="text-sm font-medium">{pick(s.school, locale)}</p>
                  <p className="text-sm text-muted-foreground">
                    {pick(s.degree, locale)}, {formatMonth(s.end, locale)}
                  </p>
                </div>
              ))}
            </section>
            {education.certifications.length > 0 && (
              <section>
                <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">{t.about.certifications}</h2>
                <ul className="mt-2 flex flex-col gap-2">
                  {education.certifications.map((c) => (
                    <li key={c.name} className="text-sm">
                      <p className="font-medium">{c.name}</p>
                      <p className="text-muted-foreground">
                        {c.issuer}, {formatMonth(c.date, locale)}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      </article>
    </div>
  )
}
