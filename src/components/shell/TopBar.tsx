"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { SearchTrigger } from "@/components/shell/SearchCommand"
import type { SidebarLabels, SidebarProfile } from "@/components/shell/SidebarNav"
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { MenuIcon } from "@healing-icons/react"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { cn } from "@/lib/utils"
import { href, parsePath, type Locale } from "@/lib/routes"

// Menu điện thoại chỉ tải khi cần: bớt Radix Dialog (khoảng 11 KB gzip) khỏi mọi trang.
const loadMenu = () => import("@/components/shell/MobileMenu")
const MobileMenu = dynamic(loadMenu, { ssr: false })

export function TopBar({
  locale,
  labels,
  detail,
  profile,
}: {
  locale: Locale
  labels: SidebarLabels
  detail: string
  profile: SidebarProfile
}) {
  const { open: sidebarOpen } = useSidebar()
  const pathname = usePathname()
  const { section, slug } = parsePath(pathname)
  const [open, setOpen] = useState(false)
  // Đã mở menu lần nào chưa: chưa thì không gắn MobileMenu, nên trang không tải Radix Dialog.
  const [used, setUsed] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const sectionLabel = labels.nav[section]
  const [scrolled, setScrolled] = useState(false)
  // Tên trang chi tiết: lấy từ h1 của trang, chỉ hiện khi h1 đã cuộn khỏi khung.
  const [title, setTitle] = useState<{ path: string; text: string; shown: boolean } | null>(null)

  // E4: đường kẻ dưới header khi nội dung đã cuộn (cuộn trong tấm nền từ lg, cuộn trang dưới lg).
  useEffect(() => {
    const scroller = document.querySelector<HTMLElement>("[data-panel-scroll]")
    const read = () => setScrolled((scroller && scroller.scrollTop > 0) || window.scrollY > 0)
    read()
    document.addEventListener("scroll", read, { capture: true, passive: true })
    return () => document.removeEventListener("scroll", read, { capture: true })
  }, [pathname])

  // C3: theo dõi h1 của trang chi tiết.
  useEffect(() => {
    if (!slug) return
    const h1 = document.querySelector<HTMLElement>("#main h1")
    if (!h1) return
    const top = document.querySelector("header")?.getBoundingClientRect().bottom ?? 56
    const io = new IntersectionObserver(
      ([e]) => setTitle({ path: pathname, text: h1.textContent?.trim() ?? "", shown: !e.isIntersecting }),
      { rootMargin: `-${Math.round(top)}px 0px 0px 0px` },
    )
    io.observe(h1)
    return () => io.disconnect()
  }, [pathname, slug])
  const current = title?.path === pathname ? title : null

  return (
    <header
      data-scrolled={scrolled || undefined}
      className="sticky top-0 z-30 shrink-0 border-b border-transparent bg-background/85 transition-colors duration-base data-[scrolled]:border-border motion-reduce:transition-none backdrop-blur-md supports-[backdrop-filter]:bg-background/70 lg:static lg:bg-background lg:backdrop-blur-none print:hidden"
    >
      <div className="flex h-14 items-center gap-2 px-3 sm:px-5">
        <Button
          ref={menuButton}
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label={labels.nav.menu}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => {
            setUsed(true)
            setOpen(true)
          }}
          // Tải trước khi người dùng sắp bấm, để menu mở không trễ.
          onPointerDown={loadMenu}
          onFocus={loadMenu}
        >
          <MenuIcon size={20} />
        </Button>
        {used && (
          <MobileMenu locale={locale} labels={labels} profile={profile} open={open} setOpen={setOpen} returnFocus={menuButton} />
        )}

        {/* Từ lg: nút thu gọn / mở rộng thanh bên (Ctrl+B / ⌘B), như SidebarTrigger của shadcn */}
        <SidebarTrigger className="hidden lg:inline-flex" label={sidebarOpen ? labels.nav.collapse : labels.nav.expand} />
        <Separator orientation="vertical" className="hidden data-vertical:h-4 data-vertical:self-center lg:block" />

        {/* Dưới 400px chỉ còn logo (chữ Healing vẫn là tên của link cho trình đọc màn hình), để nút bên phải không bị đẩy tràn. */}
        <Link
          href={href(locale, "home")}
          className={cn("flex shrink-0 items-center gap-2 rounded-lg lg:hidden", current?.shown && "hidden")}
        >
          <Image src="/images/brand/logo-orange.png" alt="" width={24} height={24} className="size-6" />
          <span className="font-semibold tracking-tight max-[399px]:sr-only">Healing</span>
        </Link>
        {/* Điện thoại: tên trang thay logo khi tiêu đề lớn đã cuộn khỏi khung */}
        {current?.shown && (
          <p
            aria-hidden
            className="line-clamp-2 min-w-0 animate-in text-sm leading-tight font-medium duration-base fade-in-0 motion-reduce:animate-none lg:hidden"
          >
            {current.text}
          </p>
        )}

        <Breadcrumb className="hidden min-w-0 lg:block">
          <BreadcrumbList className="flex-nowrap text-sm">
            {slug ? (
              <>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={href(locale, section)}>{sectionLabel}</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator
                  className={cn("transition-opacity duration-base motion-reduce:transition-none", !current?.shown && "opacity-0")}
                />
                <BreadcrumbItem
                  className={cn(
                    "min-w-0 transition-[opacity,translate] duration-base ease-emphasized motion-reduce:transition-none",
                    !current?.shown && "translate-y-1 opacity-0 motion-reduce:translate-y-0",
                  )}
                >
                  <BreadcrumbPage className="max-w-[48ch] truncate font-medium">{current?.text || detail}</BreadcrumbPage>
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
          {/* Điện thoại: tìm kiếm ở header; máy tính: ô tìm kiếm ở đầu thanh bên */}
          <SearchTrigger variant="icon" className="lg:hidden" />
          <Button asChild>
            <Link href={href(locale, "contact")}>
              <span className="max-[399px]:hidden">{labels.nav.contact}</span>
              <span className="min-[400px]:hidden">{labels.nav.contactShort}</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  )
}
