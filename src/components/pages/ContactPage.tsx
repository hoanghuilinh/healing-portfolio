import { getProfile } from "@/lib/content"
import { getDict } from "@/i18n"
import type { Locale } from "@/lib/routes"
import { CONTAINER } from "@/lib/site"
import { ContactForm } from "@/components/ContactForm"
import { ClockIcon, EnvelopeIcon } from "@healing-icons/react"

export async function ContactPage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const profile = await getProfile()
  return (
    <div className={`${CONTAINER} pt-10 pb-8 sm:pt-14`}>
      <p className="text-sm font-medium text-brand-foreground">{t.contact.title}</p>
      <h1 className="mt-2 text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-[2.5rem]">{t.contact.heading}</h1>
      <p className="mt-3 text-lg leading-relaxed text-pretty text-muted-foreground">{t.contact.lead}</p>
      <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <li className="inline-flex items-center gap-2 text-muted-foreground">
          <ClockIcon size={16} />
          {t.contact.response}
        </li>
        <li>
          <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline">
            <EnvelopeIcon size={16} />
            {profile.email}
          </a>
        </li>
      </ul>
      <div className="mt-10">
        <ContactForm locale={locale} t={t.contact} />
      </div>
    </div>
  )
}
