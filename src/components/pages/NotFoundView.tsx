import Link from "next/link"
import { getDict } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { CONTAINER } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { ArrowLeftIcon } from "@healing-icons/react"

export function NotFoundView({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  return (
    <div className={`${CONTAINER} flex min-h-[60dvh] flex-col items-start justify-center gap-4 py-16`}>
      <p className="font-mono text-sm text-brand-foreground">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">{t.notFound.title}</h1>
      <p className="text-muted-foreground">{t.notFound.text}</p>
      <Button asChild className="mt-2 rounded-full">
        <Link href={href(locale, "home")}>
          <ArrowLeftIcon size={16} />
          {t.notFound.home}
        </Link>
      </Button>
    </div>
  )
}
