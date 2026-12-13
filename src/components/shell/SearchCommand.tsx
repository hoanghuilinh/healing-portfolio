"use client"

import dynamic from "next/dynamic"
import { createContext, useContext, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { SidebarMenuButton } from "@/components/ui/sidebar"
import { MagnifierIcon } from "@healing-icons/react"
import type { Locale } from "@/lib/routes"

export type SearchLabels = {
  open: string
  title: string
  description: string
  placeholder: string
  empty: string
  loading: string
  results: string
}

const loadDialog = () => import("@/components/shell/SearchDialog")
const SearchDialog = dynamic(loadDialog, { ssr: false })

const KEYS = "Meta+K Control+K"
/** Nút sẽ nhận lại focus khi đóng hộp: nút vừa bấm, không thì nút tìm kiếm đang hiện (thanh bên hoặc header). */
function trigger(): HTMLButtonElement | null {
  const a = document.activeElement
  if (a instanceof HTMLButtonElement && a.getAttribute("aria-keyshortcuts") === KEYS) return a
  return [...document.querySelectorAll<HTMLButtonElement>(`button[aria-keyshortcuts="${KEYS}"]`)].find((b) => b.offsetParent !== null) ?? null
}

type Ctx = { show: () => void; labels: SearchLabels }
const SearchContext = createContext<Ctx | null>(null)

/**
 * Một hộp tìm kiếm và một phím ⌘K / Ctrl+K cho cả trang; nút mở nằm ở thanh bên (máy tính)
 * và header (điện thoại). Hộp chỉ tải khi cần (xem SearchDialog); đóng thì focus về nút đã bấm.
 */
export function SearchProvider({ locale, labels, children }: { locale: Locale; labels: SearchLabels; children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  // Đã mở lần nào chưa: chưa thì không gắn SearchDialog, nên trang không tải cmdk.
  const [used, setUsed] = useState(false)
  const returnFocus = useRef<HTMLButtonElement | null>(null)
  const set = (next: boolean) => {
    if (next) {
      setUsed(true)
      returnFocus.current = trigger()
    }
    setOpen(next)
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setUsed(true)
        setOpen((o) => {
          if (!o) returnFocus.current = trigger()
          return !o
        })
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  return (
    <SearchContext.Provider value={{ show: () => set(true), labels }}>
      {children}
      {used && <SearchDialog locale={locale} labels={labels} open={open} setOpen={set} returnFocus={returnFocus} />}
    </SearchContext.Provider>
  )
}

/** Nút mở tìm kiếm: `sidebar` là một mục trong thanh bên, `icon` là nút icon trên header điện thoại. */
export function SearchTrigger({ variant, className, tooltip = true }: { variant: "sidebar" | "icon"; className?: string; tooltip?: boolean }) {
  const ctx = useContext(SearchContext)
  if (!ctx) return null
  const common = {
    onClick: ctx.show,
    // Tải trước khi người dùng sắp bấm, để hộp mở không trễ.
    onPointerEnter: loadDialog,
    onFocus: loadDialog,
    "aria-keyshortcuts": KEYS,
  }
  if (variant === "icon")
    return (
      <Button variant="ghost" size="icon" aria-label={ctx.labels.open} className={className} {...common}>
        <MagnifierIcon size={18} />
      </Button>
    )
  return (
    <SidebarMenuButton tooltip={tooltip ? ctx.labels.open : undefined} className={className} {...common}>
      <MagnifierIcon />
      <span>{ctx.labels.open}</span>
      <Kbd aria-hidden="true" className="ml-auto group-data-[collapsible=icon]:hidden">
        ⌘K
      </Kbd>
    </SidebarMenuButton>
  )
}
