"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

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

/**
 * Vùng cuộn bên trong tấm nền (từ lg). Trình duyệt chỉ tự nhớ vị trí cuộn của
 * cả trang, nên ở đây lưu vị trí theo từng mục lịch sử: quay lại mục đã có thì
 * trả về chỗ cũ, mục mới thì lên đầu. Dưới lg vùng này không cuộn.
 */
export function PanelScroll({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const pathname = usePathname()
  const key = useRef<string | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const save = () => {
      if (!key.current) return
      try {
        const all = read()
        all[key.current] = el.scrollTop
        sessionStorage.setItem(STORE, JSON.stringify(all))
      } catch {}
    }
    el.addEventListener("scroll", save, { passive: true })
    return () => el.removeEventListener("scroll", save)
  }, [])

  useEffect(() => {
    const el = ref.current
    key.current = entryKey()
    if (!el) return
    const y = key.current ? read()[key.current] : undefined
    if (typeof y === "number") {
      // Đợi trang hiện đủ chiều cao rồi mới cuộn lại
      let tries = 0
      const restore = () => {
        el.scrollTo({ top: y })
        if (Math.abs(el.scrollTop - y) > 2 && tries++ < 20) requestAnimationFrame(restore)
      }
      restore()
    } else if (!location.hash) {
      el.scrollTo({ top: 0 })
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
