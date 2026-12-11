import { getProfile } from "@/lib/content"
import { getDict } from "@/i18n"
import type { Locale } from "@/lib/routes"
import { CONTAINER } from "@/lib/site"
import { ContactForm } from "@/components/ContactForm"
import { CopyButton } from "@/components/CopyButton"
import { EnvelopeIcon } from "@healing-icons/react"

export async function ContactPage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const profile = await getProfile()
  return (
    <div className={`${CONTAINER} pt-10 pb-8 sm:pt-14`}>
      <p className="text-sm font-medium text-brand-foreground">{t.contact.title}</p>
      <h1 className="mt-2 text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-[2.5rem]">{t.contact.heading}</h1>
      <p className="mt-3 text-lg leading-relaxed text-pretty text-muted-foreground">{t.contact.lead}</p>
      <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <li>
          <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline">
            <EnvelopeIcon size={16} />
            {profile.email}
          </a>
        </li>
        <li>
          <CopyButton value={profile.email} label={t.contact.copyEmail} done={t.contact.copied} />
        </li>
      </ul>
      <div className="mt-10">
        <ContactForm locale={locale} t={t.contact} email={profile.email} />
      </div>
    </div>
  )
}
