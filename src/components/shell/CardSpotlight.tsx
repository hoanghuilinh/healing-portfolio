"use client"

import { useEffect } from "react"

/**
 * G5 (reviews/animation_v02_card-hover.html): vệt sáng trong thẻ đi theo con trỏ. Một bộ nghe
 * pointermove cho cả trang, gộp theo khung hình (requestAnimationFrame); chỉ đặt hai biến
 * --spot-x, --spot-y trên thẻ đang rê, vệt sáng dịch bằng transform (không layout, không paint).
 * Chỉ chạy với chuột và khi không giảm chuyển động.
 */
export function CardSpotlight() {
  useEffect(() => {
    const ok = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
    if (!ok.matches) return
    let frame = 0
    let last: PointerEvent | null = null
    const apply = () => {
      frame = 0
      const e = last
      if (!e || !(e.target instanceof Element)) return
      const card = e.target.closest<HTMLElement>(".card-lift [data-slot=card]")
      if (!card) return
      const r = card.getBoundingClientRect()
      card.style.setProperty("--spot-x", `${Math.round(e.clientX - r.left)}px`)
      card.style.setProperty("--spot-y", `${Math.round(e.clientY - r.top)}px`)
    }
    const onMove = (e: PointerEvent) => {
      last = e
      if (!frame) frame = requestAnimationFrame(apply)
    }
    document.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      document.removeEventListener("pointermove", onMove)
      cancelAnimationFrame(frame)
    }
  }, [])
  return null
}
