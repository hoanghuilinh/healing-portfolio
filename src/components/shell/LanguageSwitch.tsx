"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { switchLocale, type Locale } from "@/lib/routes"

/** Nút VI/EN: sang đúng trang tương ứng ở ngôn ngữ kia. */
export function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname()
  const to: Locale = locale === "vi" ? "en" : "vi"
  return (
    <Button asChild variant="ghost" size="sm" className="text-xs font-semibold tracking-wide">
      <Link href={switchLocale(pathname, to)} hrefLang={to} lang={to} title={label} prefetch={false}>
        {to.toUpperCase()}
        <span className="sr-only"> ({label})</span>
      </Link>
    </Button>
  )
}
