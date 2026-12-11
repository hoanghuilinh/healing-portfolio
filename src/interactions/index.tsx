"use client"

import dynamic from "next/dynamic"

/** Khoá demo (trường `demo` trong content/interactions) trỏ tới component chạy thật. */
const DEMOS = {
  "spotlight-card": dynamic(() => import("@/interactions/SpotlightCard")),
  "magnetic-button": dynamic(() => import("@/interactions/MagneticButton")),
  "shimmer-text": dynamic(() => import("@/interactions/ShimmerText")),
} as const

export function Demo({ name }: { name: string }) {
  const Comp = DEMOS[name as keyof typeof DEMOS]
  if (!Comp) return null
  return <Comp />
}
