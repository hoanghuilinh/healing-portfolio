"use client"

import { usePathname } from "next/navigation"
import { useEffect } from "react"

/**
 * C1 (reviews/animation_v01.html): khối có lớp .reveal hiện dần một lần khi cuộn tới, theo
 * IntersectionObserver (không nghe sự kiện cuộn). C3: khối đang trong khung lúc tải trang
 * được đánh dấu hiện sẵn trước khi bật .reveal-ready nên không bao giờ bị ẩn rồi hiện.
 * Khi nhảy cuộn (phím End, mục lục), khối đã vượt qua mà không giao khung cũng được đánh
 * dấu: mỗi khối hiện thì mọi khối đứng trước nó cũng hiện.
 */
export function RevealOnScroll() {
  const pathname = usePathname()
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let io: IntersectionObserver | undefined
    // Chờ một khung hình: PanelScroll (cha) đưa vị trí cuộn về đầu trang sau effect này.
    const first = requestAnimationFrame(() => {
      // Bỏ qua trang cũ Next giữ lại ở chế độ ẩn (không có hộp hiển thị).
      const all = [...document.querySelectorAll<HTMLElement>(".reveal")].filter((el) => el.getClientRects().length)
      const reveal = (el: HTMLElement) => {
        for (const prev of all.slice(0, all.indexOf(el) + 1)) {
          if (prev.hasAttribute("data-revealed")) continue
          prev.setAttribute("data-revealed", "")
          io?.unobserve(prev)
        }
      }
      for (const el of all) if (el.getBoundingClientRect().top < window.innerHeight) reveal(el)
      document.documentElement.classList.add("reveal-ready")
      io = new IntersectionObserver((entries) => {
        for (const e of entries) if (e.isIntersecting) reveal(e.target as HTMLElement)
      })
      for (const el of all) if (!el.hasAttribute("data-revealed")) io.observe(el)
    })
    return () => {
      cancelAnimationFrame(first)
      io?.disconnect()
    }
  }, [pathname])
  return null
}
