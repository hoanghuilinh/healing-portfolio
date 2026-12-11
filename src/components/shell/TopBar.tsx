"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { SidebarNav } from "@/components/shell/SidebarNav"
import { ThemeToggle } from "@/components/shell/ThemeToggle"
import { LanguageSwitch } from "@/components/shell/LanguageSwitch"
import { MenuIcon } from "@healing-icons/react"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { href, parsePath, type Locale } from "@/lib/routes"
import type { Dict } from "@/i18n/vi"

type Labels = {
  nav: Dict["nav"]
  theme: string
  switchTo: string
  detail: string
}

export function TopBar({ locale, labels }: { locale: Locale; labels: Labels }) {
  const pathname = usePathname()
  const { section, slug } = parsePath(pathname)
  const [open, setOpen] = useState(false)
  const sectionLabel = labels.nav[section]

  return (
    <header className="sticky top-0 z-30 shrink-0 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70 lg:static lg:bg-background lg:backdrop-blur-none print:hidden">
      <div className="flex h-14 items-center gap-2 px-3 sm:px-5">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label={labels.nav.menu}>
              <MenuIcon size={20} />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground shell-glow [&>[data-slot=sheet-close]]:text-sidebar">
            <SheetTitle className="sr-only">{labels.nav.primary}</SheetTitle>
            <SidebarNav locale={locale} nav={labels.nav} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>

        <Link href={href(locale, "home")} className="flex items-center gap-2 rounded-lg lg:hidden">
          <Image src="/images/brand/logo.png" alt="" width={24} height={24} className="size-6" />
          <span className="font-semibold tracking-tight">Healing</span>
        </Link>

        <Breadcrumb className="hidden min-w-0 lg:block">
          <BreadcrumbList className="flex-nowrap text-sm">
            {slug ? (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={href(locale, section)}>{sectionLabel}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="max-w-[40ch] truncate font-medium">{labels.detail}</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            ) : (
              <BreadcrumbItem>
                <BreadcrumbPage className="font-medium">{sectionLabel}</BreadcrumbPage>
              </BreadcrumbItem>
            )}
          </BreadcrumbList>
        </Breadcrumb>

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
