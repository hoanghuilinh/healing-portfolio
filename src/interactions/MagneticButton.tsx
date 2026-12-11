"use client"

import { useRef } from "react"
import { useReducedMotion } from "@/interactions/useReducedMotion"
import { MagnetIcon } from "@healing-icons/react"

/** Nút hút theo con trỏ trong bán kính gần, nhả ra mượt khi rời. */
export default function MagneticButton() {
  const ref = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  function move(e: React.PointerEvent<HTMLDivElement>) {
    const el = ref.current
    if (!el || reduced) return
    const r = el.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    el.style.transform = `translate(${dx * 0.3}px, ${dy * 0.4}px)`
  }
  function leave() {
    if (ref.current) ref.current.style.transform = ""
  }
  return (
    <div onPointerMove={move} onPointerLeave={leave} className="flex h-56 w-full max-w-md items-center justify-center rounded-2xl border border-dashed border-border">
      <button
        ref={ref}
        type="button"
        className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground shadow-md transition-transform duration-200 ease-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <MagnetIcon size={18} />
        Magnetic
      </button>
    </div>
  )
}
