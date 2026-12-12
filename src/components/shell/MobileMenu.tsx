"use client"

import type { RefObject } from "react"
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { SidebarNav } from "@/components/shell/SidebarNav"
import type { Locale } from "@/lib/routes"
import type { Dict } from "@/i18n/vi"

/**
 * Menu trượt trên điện thoại. TopBar chỉ tải file này (và Radix Dialog) khi người dùng
 * bấm nút menu lần đầu; không có DialogTrigger nên tự trả focus về nút khi đóng.
 */
export default function MobileMenu({
  locale,
  nav,
  open,
  setOpen,
  returnFocus,
}: {
  locale: Locale
  nav: Dict["nav"]
  open: boolean
  setOpen: (open: boolean) => void
  returnFocus: RefObject<HTMLButtonElement | null>
}) {
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="left"
        className="w-72 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground shell-glow [&>[data-slot=sheet-close]]:text-sidebar"
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          returnFocus.current?.focus()
        }}
      >
        <SheetTitle className="sr-only">{nav.primary}</SheetTitle>
        <SidebarNav locale={locale} nav={nav} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}
