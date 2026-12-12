import Link from "next/link"
import { getLab } from "@/lib/content"
import { getDict } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { CONTAINER_WIDE } from "@/lib/site"
import { Button } from "@/components/ui/button"
import { FilterGrid } from "@/components/FilterGrid"
import { PageHeader } from "@/components/PageHeader"
import { LabCard } from "@/components/cards"
import { LightbulbIcon } from "@healing-icons/react"

export async function LabPage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const lab = await getLab()
  const cats = [...new Set(lab.map((l) => l.category))]
  return (
    <div className={`${CONTAINER_WIDE} pb-8`}>
      <PageHeader title={t.lab.title} lead={t.lab.lead}>
        <p className="text-sm text-muted-foreground">{t.ui.items(lab.length)}</p>
      </PageHeader>
      <FilterGrid
        label={t.lab.title}
        allLabel={t.ui.all}
        options={cats.map((v) => ({ value: v, label: t.enums.labCategory[v] }))}
        cats={lab.map((l) => [l.category])}
        unit={t.lab.unit}
        className="sm:grid-cols-2 lg:grid-cols-3"
      >
        {lab.map((l) => (
          <LabCard key={l.slug} l={l} locale={locale} />
        ))}
      </FilterGrid>
      <aside className="mt-10 flex flex-col items-start gap-3 rounded-block border border-dashed border-border p-6 sm:flex-row sm:items-center">
        <LightbulbIcon size={24} className="text-brand-foreground" />
        <div className="flex-1">
          <p className="font-semibold">{t.lab.ideaTitle}</p>
          <p className="text-sm text-muted-foreground">{t.lab.ideaText}</p>
        </div>
        <Button asChild variant="outline" className="rounded-full">
          <Link href={href(locale, "contact")}>{t.lab.ideaCta}</Link>
        </Button>
      </aside>
    </div>
  )
}
