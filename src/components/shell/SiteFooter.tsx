import { Separator } from "@/components/ui/separator"
import Link from "next/link"
import { getProfile } from "@/lib/content"
import { getDict } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { CONTAINER_WIDE } from "@/lib/site"
import { rssPath } from "@/lib/rss"

const SOCIAL_LABEL = {
  linkedin: "LinkedIn",
  behance: "Behance",
  dribbble: "Dribbble",
  github: "GitHub",
  x: "X",
  threads: "Threads",
  facebook: "Facebook",
} as const

export async function SiteFooter({ locale }: { locale: Locale }) {
  "use cache"
  const t = getDict(locale)
  const profile = await getProfile()
  return (
    <footer className="mt-24">
      <Separator />
      <div className={`${CONTAINER_WIDE} flex flex-col gap-6 py-10 text-sm sm:flex-row sm:items-start sm:justify-between`}>
        <div className="flex flex-col gap-2">
          <a href={`mailto:${profile.email}`} className="w-fit font-medium underline-offset-4 hover:underline">
            {profile.email}
          </a>
          <p className="text-muted-foreground">
            © {new Date().getFullYear()} {t.footer.rights}{" "}
            <a href="https://healing-icons.vercel.app" className="underline-offset-4 hover:underline" target="_blank" rel="noopener noreferrer">
              {t.footer.icons}
            </a>
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2">
          {profile.socials.map((s) => (
            <li key={s.platform}>
              <a href={s.url} target="_blank" rel="noopener noreferrer me" className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
                {SOCIAL_LABEL[s.platform]}
              </a>
            </li>
          ))}
          <li>
            <a href={rssPath(locale)} aria-label={t.footer.rss} className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              RSS
            </a>
          </li>
          <li>
            <Link href={href(locale, "contact")} className="font-medium text-brand-foreground underline-offset-4 hover:underline">
              {t.nav.contact}
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  )
}
