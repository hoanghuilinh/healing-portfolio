"use client"

import type { RefObject } from "react"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { SidebarNav, type SidebarLabels, type SidebarProfile } from "@/components/shell/SidebarNav"
import type { Locale } from "@/lib/routes"

/**
 * Menu trượt trên điện thoại. TopBar chỉ tải file này (và Radix Dialog) khi người dùng
 * bấm nút menu lần đầu; không có DialogTrigger nên tự trả focus về nút khi đóng.
 */
export default function MobileMenu({
  locale,
  labels,
  profile,
  open,
  setOpen,
  returnFocus,
}: {
  locale: Locale
  labels: SidebarLabels
  profile: SidebarProfile
  open: boolean
  setOpen: (open: boolean) => void
  returnFocus: RefObject<HTMLButtonElement | null>
}) {
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="left"
        className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground shell-glow [&>[data-slot=sheet-close]]:text-sidebar" /* shadcn-ok: menu điện thoại là bản sao thanh bên tối, dùng token sidebar và nội dung tự canh lề */
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          returnFocus.current?.focus()
        }}
      >
        <SheetTitle className="sr-only">{labels.nav.primary}</SheetTitle>
        <div className="flex h-full flex-col">
          <SidebarNav locale={locale} labels={labels} profile={profile} onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  )
}
