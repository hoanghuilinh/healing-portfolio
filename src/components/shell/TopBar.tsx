"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { SidebarNav, type LabLink } from "@/components/shell/SidebarNav"
import { ThemeToggle } from "@/components/shell/ThemeToggle"
import { LanguageSwitch } from "@/components/shell/LanguageSwitch"
import { ChevronRightIcon, MenuIcon } from "@healing-icons/react"
import { href, parsePath, type Locale } from "@/lib/routes"
import type { Dict } from "@/i18n/vi"

type Labels = {
  nav: Dict["nav"]
  newTab: string
  theme: string
  switchTo: string
  detail: string
}

export function TopBar({ locale, labels, labLinks }: { locale: Locale; labels: Labels; labLinks: LabLink[] }) {
  const pathname = usePathname()
  const { section, slug } = parsePath(pathname)
  const [open, setOpen] = useState(false)
  const sectionLabel = labels.nav[section]

  return (
    <header className="sticky top-0 z-30 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 lg:rounded-t-[20px]">
      <div className="flex h-14 items-center gap-2 px-3 sm:px-5">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label={labels.nav.menu}>
              <MenuIcon size={20} />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground shell-glow [&>[data-slot=sheet-close]]:text-sidebar">
            <SheetTitle className="sr-only">{labels.nav.primary}</SheetTitle>
            <SidebarNav locale={locale} nav={labels.nav} newTab={labels.newTab} labLinks={labLinks} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>

        <Link href={href(locale, "home")} className="flex items-center gap-2 rounded-lg lg:hidden">
          <Image src="/images/brand/logo.png" alt="" width={24} height={24} className="size-6" />
          <span className="font-semibold tracking-tight">Healing</span>
        </Link>

        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm lg:flex">
          {slug ? (
            <>
              <Link href={href(locale, section)} className="rounded-md text-muted-foreground hover:text-foreground">
                {sectionLabel}
              </Link>
              <ChevronRightIcon size={14} className="text-muted-foreground" />
              <span aria-current="page" className="max-w-[40ch] truncate font-medium">
                {labels.detail}
              </span>
            </>
          ) : (
            <span aria-current="page" className="font-medium">
              {sectionLabel}
            </span>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
          <LanguageSwitch locale={locale} label={labels.switchTo} />
          <ThemeToggle label={labels.theme} />
          <Button asChild variant="outline" className="hidden rounded-full px-3.5 sm:inline-flex">
            <Link href={href(locale, "cv")}>{labels.nav.cv}</Link>
          </Button>
          <Button asChild className="rounded-full px-3.5">
            <Link href={href(locale, "contact")}>{labels.nav.contact}</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
