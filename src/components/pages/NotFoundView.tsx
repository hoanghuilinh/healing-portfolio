import Link from "next/link"
import { getDict } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { CONTAINER } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { ArrowLeftIcon, CompassIcon } from "@healing-icons/react"

export function NotFoundView({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  return (
    <div className={`${CONTAINER} flex min-h-[60dvh] items-center py-16`}>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CompassIcon size={24} />
          </EmptyMedia>
          <EmptyTitle>
            <h1 className="text-2xl font-semibold tracking-tight">
              <span className="sr-only">404. </span>
              {t.notFound.title}
            </h1>
          </EmptyTitle>
          <EmptyDescription>{t.notFound.text}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild className="rounded-full">
              <Link href={href(locale, "home")}>
                <ArrowLeftIcon size={16} />
                {t.notFound.home}
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href={href(locale, "projects")}>{t.nav.projects}</Link>
            </Button>
          </div>
        </EmptyContent>
      </Empty>
    </div>
  )
}
