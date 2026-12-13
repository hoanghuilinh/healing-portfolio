"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { NAV } from "@/lib/site"
import { href, parsePath, type Locale } from "@/lib/routes"
import type { Dict } from "@/i18n/vi"
import { NavIcon } from "@/components/shell/NavIcon"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
} from "@/components/ui/sidebar"

/**
 * Thanh điều hướng bên trái (và trong menu điện thoại), dựng bằng `Sidebar` của shadcn.
 * `collapsible="none"`: thanh luôn mở, không thu gọn; nền trong suốt để thấy ánh xanh của khung (Framer).
 * `SidebarProvider` đặt ngay đây (không bọc cả trang) vì `SidebarMenuButton` cần context;
 * `min-h-0 h-full` thay `min-h-svh` mặc định để vừa khung cố định và menu điện thoại.
 */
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
    <SidebarProvider className="h-full min-h-0">
      <Sidebar collapsible="none" className="w-full gap-5 bg-transparent px-4 pt-5 pb-4">
        <SidebarHeader className="p-0">
          <Link
            href={href(locale, "home")}
            onClick={onNavigate}
            className="flex items-center gap-2.5 rounded-xl px-2 py-1 text-sidebar-foreground outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <Image src="/images/brand/logo.png" alt="" width={30} height={30} className="size-[30px]" loading="eager" />
            <span className="text-lg font-semibold tracking-tight">Healing</span>
          </Link>
        </SidebarHeader>

        <SidebarContent className="gap-3 overflow-visible">
          <nav aria-label={nav.primary}>
            {NAV.map((group, gi) => (
              <SidebarGroup key={gi} className="px-0">
                {group.label && (
                  <SidebarGroupLabel className="h-auto px-3 pb-1 text-xs font-medium text-sidebar-muted-foreground">
                    {nav[group.label]}
                  </SidebarGroupLabel>
                )}
                <SidebarMenu className="gap-0.5">
                  {group.items.map((item) => {
                    const active = current === item.key
                    return (
                      <SidebarMenuItem key={item.key}>
                        <SidebarMenuButton
                          asChild
                          isActive={active}
                          className="h-9 gap-3 font-medium text-sidebar-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-foreground data-active:bg-sidebar-accent data-active:text-sidebar-foreground has-[>svg:first-child]:pl-3 [&_svg]:size-[18px]"
                        >
                          <Link href={href(locale, item.key)} onClick={onNavigate} aria-current={active ? "page" : undefined}>
                            <NavIcon name={item.icon} active={active} className={active ? "text-sidebar-primary" : "text-sidebar-muted-foreground"} />
                            <span>{nav[item.key]}</span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  })}
                </SidebarMenu>
              </SidebarGroup>
            ))}
          </nav>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}
