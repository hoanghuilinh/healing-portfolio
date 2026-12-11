"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { NAV } from "@/lib/site"
import { href, parsePath, type Locale } from "@/lib/routes"
import type { Dict } from "@/i18n/vi"
import { NavIcon } from "@/components/shell/NavIcon"

export function SidebarNav({
  locale,
  nav,
  onNavigate,
}: {
  locale: Locale
  nav: Dict["nav"]
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const current = parsePath(pathname).section

  return (
    <div className="flex h-full flex-col gap-7 px-4 pt-5 pb-4">
      <Link
        href={href(locale, "home")}
        onClick={onNavigate}
        className="flex items-center gap-2.5 rounded-xl px-2 py-1 text-sidebar-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
      >
        <Image src="/images/brand/logo.png" alt="" width={30} height={30} className="size-[30px]" loading="eager" />
        <span className="text-lg font-semibold tracking-tight">Healing</span>
      </Link>

      <nav aria-label={nav.primary} className="flex flex-col gap-5">
        {NAV.map((group, gi) => (
          <div key={gi} className="flex flex-col gap-1">
            {group.label && (
              <p className="px-3 pb-1 text-xs font-medium text-sidebar-muted-foreground">{nav[group.label]}</p>
            )}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const active = current === item.key
                return (
                  <li key={item.key}>
                    <Link
                      href={href(locale, item.key)}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-sidebar-foreground transition-colors outline-none hover:bg-sidebar-accent/70 focus-visible:ring-2 focus-visible:ring-sidebar-ring",
                        active && "bg-sidebar-accent",
                      )}
                    >
                      <NavIcon name={item.icon} active={active} className={active ? "text-sidebar-primary" : "text-sidebar-muted-foreground"} />
                      {nav[item.key]}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

    </div>
  )
}
