"use client"

import { useRef } from "react"
import { SparkleIcon } from "@healing-icons/react"

/** Đèn rọi theo con trỏ: chỉ đổi biến CSS, không render lại React. */
export default function SpotlightCard() {
  const ref = useRef<HTMLDivElement>(null)
  function move(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty("--x", `${e.clientX - r.left}px`)
    el.style.setProperty("--y", `${e.clientY - r.top}px`)
  }
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      {[0, 1].map((i) => (
        <div
          key={i}
          ref={i === 0 ? ref : undefined}
          onPointerMove={i === 0 ? move : undefined}
          className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 [--x:50%] [--y:50%]"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-px opacity-0 transition-opacity duration-slow group-hover:opacity-100 motion-reduce:transition-none"
            style={{ background: "radial-gradient(240px circle at var(--x) var(--y), color-mix(in oklch, var(--chart-1) 22%, transparent), transparent 70%)" }}
          />
          <SparkleIcon size={22} className="relative text-sidebar-primary" />
          <p className="relative mt-4 font-semibold">{i === 0 ? "Spotlight" : "Static"}</p>
          <p className="relative mt-1 text-sm text-muted-foreground">{i === 0 ? "Hover me" : "No effect, for comparison"}</p>
        </div>
      ))}
    </div>
  )
}
