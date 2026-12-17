"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useTheme } from "next-themes"
import { useSyncExternalStore } from "react"
import { NAV } from "@/lib/site"
import { href, parsePath, switchLocale, type Locale } from "@/lib/routes"
import type { Dict } from "@/i18n/vi"
import { NavIcon } from "@/components/shell/NavIcon"
import { SearchTrigger } from "@/components/shell/SearchCommand"
import { ThemeToggle } from "@/components/shell/ThemeToggle"
import { LanguageSwitch } from "@/components/shell/LanguageSwitch"
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "@/components/ui/sidebar"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { MoonIcon, SunIcon } from "@healing-icons/react"

export type SidebarProfile = { name: string; avatar: string; available: boolean }

export type SidebarLabels = {
  nav: Dict["nav"]
  theme: string
  themeLight: string
  themeDark: string
  switchTo: string
}

const noop = () => () => {}

/**
 * Nội dung thanh bên, dùng chung cho `Sidebar` (máy tính, thu gọn được) và menu trượt trên điện thoại.
 * Ba tầng: tìm kiếm + điều hướng ở trên, hồ sơ + cài đặt ở đáy. Lớp `dark`: thanh bên luôn tối nên
 * mọi token bên trong (nút, nhóm chọn, Kbd) lấy giá trị nền tối ở cả hai chế độ.
 */
export function SidebarNav({
  locale,
  labels,
  profile,
  onNavigate,
}: {
  locale: Locale
  labels: SidebarLabels
  profile: SidebarProfile
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const current = parsePath(pathname).section
  const { nav } = labels
  // Tooltip chỉ cần khi thanh bên thu gọn; trong menu trượt (có onNavigate) thì bỏ, vì Tooltip mở theo focus
  // sẽ nuốt phím Esc (Esc đóng tooltip thay vì đóng menu).
  const tip = (text: string) => (onNavigate ? undefined : text)

  return (
    <div className="dark contents text-sidebar-foreground">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip={tip("Healing")}>
              <Link href={href(locale, "home")} onClick={onNavigate}>
                <Image src="/images/brand/logo-orange.png" alt="" width={32} height={32} className="size-8" loading="eager" />
                <span className="text-lg font-semibold tracking-tight">Healing</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SearchTrigger variant="sidebar" tooltip={!onNavigate} />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <nav aria-label={nav.primary}>
          {NAV.map((group, gi) => (
            <SidebarGroup key={gi}>
              {group.label && <SidebarGroupLabel>{nav[group.label]}</SidebarGroupLabel>}
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = current === item.key
                  return (
                    <SidebarMenuItem key={item.key}>
                      <SidebarMenuButton asChild isActive={active} tooltip={tip(nav[item.key])}>
                        <Link href={href(locale, item.key)} onClick={onNavigate} aria-current={active ? "page" : undefined}>
                          <NavIcon name={item.icon} active={active} className={active ? "text-sidebar-primary" : "text-sidebar-foreground/70"} />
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

      <SidebarFooter>
        <SidebarSeparator />
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" tooltip={tip(profile.name)}>
              <Link href={href(locale, "about")} onClick={onNavigate}>
                <Image src={profile.avatar} alt="" width={32} height={32} className="size-8 rounded-lg object-cover" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{profile.name}</span>
                  {profile.available && <span className="truncate text-xs text-sidebar-foreground/70">{nav.availableShort}</span>}
                </span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <Settings locale={locale} labels={labels} />
      </SidebarFooter>
    </div>
  )
}

/**
 * Cài đặt ở đáy thanh bên. Mở rộng: hai nhóm chọn (VI/EN, Sáng/Tối). Thu gọn: mỗi cài đặt còn một nút
 * icon đổi qua lại (ThemeToggle, LanguageSwitch), xếp dọc.
 */
function Settings({ locale, labels }: { locale: Locale; labels: SidebarLabels }) {
  const router = useRouter()
  const pathname = usePathname()
  const { resolvedTheme, setTheme } = useTheme()
  // Chủ đề chỉ biết ở trình duyệt: trước khi gắn thì chưa chọn mục nào, để HTML server và client khớp.
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const { nav } = labels

  return (
    <>
      <div className="flex gap-2 group-data-[collapsible=icon]:hidden">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={0}
          value={locale}
          aria-label={nav.language}
          onValueChange={(v) => v && v !== locale && router.push(switchLocale(pathname, v as Locale))}
        >
          <ToggleGroupItem value="vi" lang="vi" aria-label="Tiếng Việt">
            VI
          </ToggleGroupItem>
          <ToggleGroupItem value="en" lang="en" aria-label="English">
            EN
          </ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          spacing={0}
          value={mounted ? resolvedTheme : ""}
          aria-label={nav.themeGroup}
          onValueChange={(v) => v && setTheme(v)}
        >
          <ToggleGroupItem value="light" aria-label={labels.themeLight}>
            <SunIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value="dark" aria-label={labels.themeDark}>
            <MoonIcon />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="hidden flex-col items-center gap-1 group-data-[collapsible=icon]:flex">
        <LanguageSwitch locale={locale} label={labels.switchTo} />
        <ThemeToggle label={labels.theme} />
      </div>
    </>
  )
}
