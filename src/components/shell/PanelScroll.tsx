"use client"

import { usePathname } from "next/navigation"
import { useEffect, useLayoutEffect, useRef } from "react"

const STORE = "panel-scroll"

type Nav = { currentEntry?: { key: string } | null }
/** Khoá của mục lịch sử hiện tại (Navigation API); giữ nguyên khi Back / Forward. */
const entryKey = () => (window as unknown as { navigation?: Nav }).navigation?.currentEntry?.key ?? null

function read(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) ?? "{}")
  } catch {
    return {}
  }
}

// Back / Forward ở trình duyệt chưa có Navigation API (không có khoá mục lịch sử): để trình duyệt tự trả vị trí.
let popped = false
if (typeof window !== "undefined") window.addEventListener("popstate", () => (popped = true))

/** Dưới lg cả trang cuộn (window); từ lg chỉ tấm nền cuộn. */
const panelScrolls = (el: HTMLElement) => el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY !== "visible"
const getY = (el: HTMLElement) => (panelScrolls(el) ? el.scrollTop : window.scrollY)
const setY = (el: HTMLElement, y: number) => {
  if (panelScrolls(el)) el.scrollTop = y
  else window.scrollTo({ top: y, behavior: "instant" })
}

/**
 * Vị trí cuộn khi chuyển trang. Mở trang mới thì lên đầu NGAY khi DOM đổi (layout effect,
 * trước khi vẽ và trước khi View Transition chụp trang mới), nên không còn cảnh trang mới
 * hiện ở độ cuộn của trang cũ rồi mới nhảy lên. Back / Forward thì trả về chỗ cũ, lưu
 * theo từng mục lịch sử cho cả cuộn cửa sổ (điện thoại) và cuộn trong tấm nền (từ lg).
 * Link có #hash thì để trình duyệt cuộn tới mục đó.
 */
export function PanelScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const key = useRef<string | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let frame = 0
    const save = () => {
      frame = 0
      if (!key.current) return
      try {
        const all = read()
        all[key.current] = getY(el)
        sessionStorage.setItem(STORE, JSON.stringify(all))
      } catch {}
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(save)
    }
    el.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      el.removeEventListener("scroll", onScroll)
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(frame)
    }
  }, [])

  useLayoutEffect(() => {
    const el = ref.current
    key.current = entryKey()
    if (!el) return
    const y = key.current ? read()[key.current] : undefined
    const wasPop = popped
    popped = false
    if (typeof y === "number" && y > 0) {
      // Back / Forward: đợi trang đủ chiều cao rồi trả về chỗ cũ.
      let tries = 0
      const restore = () => {
        setY(el, y)
        if (Math.abs(getY(el) - y) > 2 && tries++ < 20) requestAnimationFrame(restore)
      }
      restore()
    } else if (!location.hash && !(wasPop && !key.current)) {
      el.scrollTop = 0
      window.scrollTo({ top: 0, behavior: "instant" })
    }
  }, [pathname])

  return (
    <div
      ref={ref}
      data-panel-scroll
      className="flex flex-1 flex-col lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain lg:[scrollbar-gutter:stable] lg:[scrollbar-width:thin] print:overflow-visible"
    >
      {children}
    </div>
  )
}
