"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

/**
 * E3: khối có lớp .reveal hiện dần một lần khi cuộn tới. Khối đang trong khung lúc
 * tải trang được đánh dấu hiện sẵn trước khi bật .reveal-ready nên không nháy.
 * Kiểm tra theo sự kiện cuộn (không dùng IntersectionObserver) để khi nhảy cuộn
 * (phím End, mục lục) các khối đã vượt qua cũng hiện.
 */
export function RevealOnScroll() {
  const pathname = usePathname()
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let frame = 0
    const check = () => {
      frame = 0
      // Bỏ qua trang cũ Next giữ lại ở chế độ ẩn (không có hộp hiển thị).
      const limit = window.innerHeight
      for (const el of document.querySelectorAll<HTMLElement>(".reveal:not([data-revealed])")) {
        if (el.getClientRects().length && el.getBoundingClientRect().top < limit) el.setAttribute("data-revealed", "")
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check)
    }
    // Chờ một khung hình: PanelScroll (cha) đưa vị trí cuộn về đầu trang sau effect này.
    const first = requestAnimationFrame(() => {
      check()
      document.documentElement.classList.add("reveal-ready")
    })
    document.addEventListener("scroll", onScroll, { capture: true, passive: true })
    window.addEventListener("resize", onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(first)
      cancelAnimationFrame(frame)
      document.removeEventListener("scroll", onScroll, { capture: true })
      window.removeEventListener("resize", onScroll)
    }
  }, [pathname])
  return null
}
